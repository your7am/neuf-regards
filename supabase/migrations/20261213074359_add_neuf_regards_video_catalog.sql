CREATE TABLE public.nr_videos (
  type_id smallint PRIMARY KEY CHECK (type_id BETWEEN 1 AND 9),
  video_url text CHECK (
    video_url IS NULL OR (
      char_length(video_url) BETWEEN 9 AND 1800 AND
      video_url ~ '^https://[^[:space:]]+$'
    )
  )
);

ALTER TABLE public.nr_videos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.nr_videos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.nr_videos TO anon, authenticated;
CREATE POLICY "Lecture publique du catalogue Neuf Regards"
  ON public.nr_videos FOR SELECT TO anon, authenticated USING (true);

COMMENT ON TABLE public.nr_videos IS 'Catalogue vidéo public de Neuf Regards, une ligne par type.';
COMMENT ON COLUMN public.nr_videos.video_url IS 'Lien vidéo public HTTPS (YouTube, Vimeo, fichier MP4 ou WebM). Laisser NULL tant que le chapitre est en préparation.';

INSERT INTO public.nr_videos (type_id)
SELECT id FROM generate_series(1, 9) AS serie(id);
