let cached;
let expires = 0;
let pending;

function publishable(key) {
  if (typeof key !== 'string' || key.length > 2000) return false;
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const [, encoded] = key.split('.');
    return key.split('.').length === 3 && JSON.parse(atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon';
  } catch { return false; }
}

async function fetchCatalog() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const options = {signal: controller.signal, referrerPolicy: 'no-referrer'};
  try {
    const configResult = await fetch('catalog-config.json', {...options, credentials:'same-origin'});
    if (!configResult.ok) throw Error();
    const config = await configResult.json();
    if (!config.url && !config.publishableKey) return {videos:{}};
    const origin = new URL(config.url);
    if (origin.protocol !== 'https:' || origin.username || origin.password || !publishable(config.publishableKey)) throw Error();
    const endpoint = new URL('/rest/v1/nr_videos', origin.origin);
    endpoint.searchParams.set('select', 'type_id,video_url');
    endpoint.searchParams.set('order', 'type_id.asc');
    endpoint.searchParams.set('limit', '9');
    const result = await fetch(endpoint, {...options, credentials:'omit', headers:{apikey:config.publishableKey}});
    if (!result.ok) throw Error();
    const rows = await result.json();
    if (!Array.isArray(rows)) throw Error();
    const videos = {};
    for (const row of rows) {
      if (row && Number.isInteger(row.type_id) && row.type_id >= 1 && row.type_id <= 9 && typeof row.video_url === 'string') videos[row.type_id] = row.video_url;
    }
    return {videos};
  } catch { return {unavailable:true}; }
  finally {clearTimeout(timeout);}
}

export function loadCatalog() {
  if (document.getElementById('nr-default-videos')) return Promise.resolve({videos:{}});
  if (cached && Date.now() < expires) return Promise.resolve(cached);
  if (!pending) pending = fetchCatalog().then(result => {
    cached = result;
    expires = Date.now() + (result.unavailable ? 10000 : 60000);
    pending = null;
    return result;
  });
  return pending;
}
