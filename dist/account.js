// Ce code d’accès est la clé privée du profil. Il ne doit figurer ni dans une URL ni dans un journal.
const serviceOrigin = 'https://ljsuhukclesuizmnweou.supabase.co';
const storageKey = 'neuf-regards.profil-prive.v1';
const invalidCode = 'Code non reconnu. Vérifie que tu as copié tous les groupes.';
const signedOut = 'Reconnecte-toi avec ton code pour retrouver ton profil.';
const offline = 'Le service de profils est momentanément inaccessible. Réessaie dans un instant.';

function storageRead(storageName) {
  try { return window[storageName].getItem(storageKey); }
  catch { return null; }
}

function storageWrite(storageName, value) {
  try {
    if (value) window[storageName].setItem(storageKey, value);
    else window[storageName].removeItem(storageKey);
    return true;
  } catch { return false; }
}

function normalize(code) {
  if (typeof code !== 'string' || code.length > 120) return '';
  const plain = code.trim().replace(/^nr[\s-]*/i, '').replace(/[\s-]/g, '').toLowerCase();
  return /^[0-9a-f]{40}$/.test(plain) ? plain : '';
}

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function displayCode(code) {
  return 'NR-' + code.toUpperCase().match(/.{4}/g).join('-');
}

let active = normalize(storageRead('sessionStorage')) || normalize(storageRead('localStorage'));
let remembered = Boolean(active && active === storageRead('localStorage'));
let generation = 0;
let configuration;

function clearSession() {
  if (remembered && active === storageRead('localStorage')) storageWrite('localStorage', null);
  storageWrite('sessionStorage', null);
  active = '';
  remembered = false;
  generation++;
}

function useSession(code, remember) {
  if (remember) {
    remembered = storageWrite('localStorage', code);
    storageWrite('sessionStorage', remembered ? null : code);
  } else {
    storageWrite('localStorage', null);
    storageWrite('sessionStorage', code);
    remembered = false;
  }
  active = code;
}

// Une session remplacée dans un autre onglet ne doit jamais recevoir le brouillon de cet onglet.
window.addEventListener('storage', event => {
  if (remembered && (event.key === storageKey || event.key === null) && storageRead('localStorage') !== active) {
    clearSession();
    window.dispatchEvent(new Event('nr-account-signed-out'));
  }
});

function isPublicKey(key) {
  if (typeof key !== 'string' || key.length > 2048) return false;
  if (/^sb_publishable_[a-z\d_-]+$/i.test(key)) return true;
  try {
    const parts = key.split('.');
    return parts.length === 3 && JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon';
  } catch { return false; }
}

async function publicKey() {
  if (!configuration) configuration = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch('catalog-config.json', {
        credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal
      });
      if (!response.ok) throw new Error(offline);
      const config = await response.json();
      if (config.url.replace(/\/$/, '') !== serviceOrigin || !isPublicKey(config.publishableKey)) throw new Error(offline);
      return config.publishableKey;
    } finally { clearTimeout(timeout); }
  })().catch(() => { configuration = undefined; throw new Error(offline); });
  return configuration;
}

async function request(method, payload) {
  const key = await publicKey();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    let response, body;
    try {
      response = await fetch(serviceOrigin + '/rest/v1/rpc/' + method, {
        method:'POST', headers:{'Content-Type':'application/json', apikey:key},
        body:JSON.stringify(payload), signal:controller.signal, mode:'cors', cache:'no-store',
        credentials:'omit', referrerPolicy:'no-referrer', redirect:'error'
      });
      body = await response.json();
    } catch { throw Object.assign(new Error(offline), {uncertain:true}); }
    if (!response.ok) {
      if (body?.code === '23505') throw Object.assign(new Error(offline), {duplicate:true});
      if (response.status === 429) throw new Error('Trop de tentatives. Patiente un moment avant de réessayer.');
      throw new Error(offline);
    }
    if (!Array.isArray(body) || body.length > 1) throw new Error(offline);
    if (!body.length) return null;
    const {type_id:type, pistes:goals} = body[0];
    if (!(type === null || (Number.isInteger(type) && type >= 1 && type <= 9)) || !Array.isArray(goals)) throw new Error(offline);
    return {type, goals};
  } finally { clearTimeout(timeout); }
}

function stillCurrent(operation) {
  if (generation !== operation) throw new Error('La connexion a changé. Rouvre ton profil.');
}

export async function accountSession() {
  if (!active) return null;
  const operation = generation;
  const plan = await request('nr_get_profile', {p_code:active});
  stillCurrent(operation);
  if (!plan) clearSession();
  return plan;
}

export async function signUpAccount(remember = false) {
  const operation = ++generation;
  for (let attempt = 0; attempt < 2; attempt++) {
    const code = newCode();
    let plan;
    try { plan = await request('nr_create_profile', {p_code:code}); }
    catch (error) {
      if (error.duplicate) continue;
      if (!error.uncertain) throw error;
      // La création a pu réussir avant une coupure de la réponse HTTP.
      plan = await request('nr_get_profile', {p_code:code});
      if (!plan) throw error;
    }
    stillCurrent(operation);
    if (!plan) throw new Error(offline);
    useSession(code, remember === true);
    return {code:displayCode(code), plan};
  }
  throw new Error(offline);
}

export async function signInAccount(input, remember = false) {
  const code = normalize(input);
  if (!code) throw new Error(invalidCode);
  const operation = ++generation;
  const plan = await request('nr_get_profile', {p_code:code});
  stillCurrent(operation);
  if (!plan) throw new Error(invalidCode);
  useSession(code, remember === true);
  return plan;
}

export function currentAccountCode() { return active ? displayCode(active) : null; }

export async function signOutAccount() { clearSession(); }

export async function loadPlan() {
  const plan = await accountSession();
  if (!plan) throw new Error(signedOut);
  return plan;
}

export async function savePlan(type, goals) {
  if (!active) throw new Error(signedOut);
  if (!Number.isInteger(type) || type < 1 || type > 9 || !Array.isArray(goals) || goals.length > 2 ||
      goals.some(goal => goal !== type + '-a' && goal !== type + '-b') || new Set(goals).size !== goals.length) {
    throw new Error('Choisis un type et des pistes qui lui correspondent.');
  }
  const operation = generation;
  const plan = await request('nr_save_profile', {p_code:active, p_type:type, p_pistes:goals});
  stillCurrent(operation);
  if (!plan) { clearSession(); throw new Error(signedOut); }
  return plan;
}
