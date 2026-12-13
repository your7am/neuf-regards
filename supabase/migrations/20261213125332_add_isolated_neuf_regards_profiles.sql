-- Neuf Regards accounts are independent of the association's shared Auth service.
CREATE SCHEMA nr_private;
REVOKE ALL ON SCHEMA nr_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA nr_private TO anon, authenticated;

CREATE TABLE nr_private.profiles (
  code_hash bytea PRIMARY KEY CHECK (octet_length(code_hash) = 32),
  type_id smallint CHECK (type_id BETWEEN 1 AND 9),
  pistes text[] NOT NULL DEFAULT '{}',
  CONSTRAINT nr_valid_pistes CHECK (
    pistes = ARRAY[]::text[] OR (
      type_id IS NOT NULL AND pistes IN (
        ARRAY[type_id::text || '-a'], ARRAY[type_id::text || '-b'],
        ARRAY[type_id::text || '-a', type_id::text || '-b'],
        ARRAY[type_id::text || '-b', type_id::text || '-a']
      )
    )
  )
);

-- The global row carries a fresh salt per time bucket. No connection between a
-- source bucket and a profile is stored. Expired buckets are pruned on creation.
CREATE TABLE nr_private.enrollment_quota (
  bucket timestamptz NOT NULL,
  source_hash bytea NOT NULL,
  hits smallint NOT NULL,
  salt uuid,
  PRIMARY KEY (bucket, source_hash)
);
ALTER TABLE nr_private.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE nr_private.enrollment_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON nr_private.profiles, nr_private.enrollment_quota
  FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION nr_private.code_hash(p_code text)
RETURNS bytea LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
BEGIN
  IF p_code IS NULL OR length(p_code) <> 40 OR p_code ~ '[^0-9a-f]' THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Code de profil incorrect';
  END IF;
  RETURN sha256(convert_to('neuf-regards:profil:v1:' || p_code, 'UTF8'));
END;
$$;

CREATE FUNCTION nr_private.create_profile(p_code text)
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  digest bytea := nr_private.code_hash(p_code);
  slot timestamptz := date_bin(interval '15 minutes', statement_timestamp(), timestamptz '2000-01-01 00:00:00+00');
  headers jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  source text := coalesce(nullif(trim(split_part(headers->>'x-forwarded-for', ',', 1)), ''), 'unknown');
  slot_salt uuid;
BEGIN
  DELETE FROM nr_private.enrollment_quota AS q WHERE q.bucket < slot - interval '15 minutes';
  INSERT INTO nr_private.enrollment_quota AS q (bucket, source_hash, hits, salt)
    VALUES (slot, ''::bytea, 1, gen_random_uuid())
    ON CONFLICT (bucket, source_hash) DO UPDATE SET hits = q.hits + 1 WHERE q.hits < 300
    RETURNING q.salt INTO slot_salt;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = 'PT429', MESSAGE = 'Trop de créations récentes. Réessaie dans quinze minutes.';
  END IF;

  INSERT INTO nr_private.enrollment_quota AS q (bucket, source_hash, hits)
    VALUES (slot, sha256(convert_to(slot_salt::text || '/' || left(source, 128), 'UTF8')), 1)
    ON CONFLICT (bucket, source_hash) DO UPDATE SET hits = q.hits + 1 WHERE q.hits < 30;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = 'PT429', MESSAGE = 'Trop de créations récentes. Réessaie dans quinze minutes.';
  END IF;

  RETURN QUERY INSERT INTO nr_private.profiles AS p (code_hash)
    VALUES (digest) ON CONFLICT DO NOTHING RETURNING p.type_id, p.pistes;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = '23505', MESSAGE = 'Ce code existe déjà.';
  END IF;
END;
$$;

CREATE FUNCTION nr_private.get_profile(p_code text)
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = '' AS $$
  SELECT p.type_id, p.pistes FROM nr_private.profiles p
    WHERE p.code_hash = nr_private.code_hash(p_code);
$$;

CREATE FUNCTION nr_private.save_profile(p_code text, p_type smallint, p_pistes text[])
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  digest bytea := nr_private.code_hash(p_code);
BEGIN
  IF p_type IS NULL OR p_pistes IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Choisis un type et des pistes correspondantes.';
  END IF;
  RETURN QUERY UPDATE nr_private.profiles AS p SET type_id = p_type, pistes = p_pistes
    WHERE p.code_hash = digest RETURNING p.type_id, p.pistes;
EXCEPTION WHEN check_violation THEN
  RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Le type ou les pistes sont incorrects.';
END;
$$;

-- Invoker wrappers expose only the three operations. VOLATILE keeps the RPCs
-- POST-only at PostgREST, including the read operation that receives a secret.
CREATE FUNCTION public.nr_create_profile(p_code text)
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  SELECT * FROM nr_private.create_profile(p_code);
$$;
CREATE FUNCTION public.nr_get_profile(p_code text)
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  SELECT * FROM nr_private.get_profile(p_code);
$$;
CREATE FUNCTION public.nr_save_profile(p_code text, p_type smallint, p_pistes text[])
RETURNS TABLE(type_id smallint, pistes text[])
LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$
  SELECT * FROM nr_private.save_profile(p_code, p_type, p_pistes);
$$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA nr_private FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.nr_create_profile(text), public.nr_get_profile(text),
  public.nr_save_profile(text, smallint, text[]) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION nr_private.create_profile(text), nr_private.get_profile(text),
  nr_private.save_profile(text, smallint, text[]), public.nr_create_profile(text),
  public.nr_get_profile(text), public.nr_save_profile(text, smallint, text[]) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
