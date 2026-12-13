from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1] / 'dist'
OUT = ROOT / 'Neuf-Regards.html'

def read(name):
    return (ROOT / name).read_text()

def uri(name):
    p = ROOT / name
    data = base64.b64encode(p.read_bytes()).decode('ascii')
    media = {'.woff': 'font/woff', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg'}[p.suffix]
    return f'data:{media};base64,{data}'

def jsjson(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')

def changed(s, old, new):
    assert s.count(old) == 1, f'Source à actualiser : {old}'
    return s.replace(old, new)

portable_video_storage = '''
const defaultVideos = JSON.parse(document.getElementById("nr-default-videos").textContent);
const signature = [...JSON.stringify(defaultVideos)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
const collectionKey = "neuf-regards.offline.video.v1." + signature;
let activeVideos = null;
'''
portable_video_io = '''
function readCollection() {
  if (activeVideos) return {videos:{...activeVideos}};
  try {
    const saved = localStorage.getItem(collectionKey);
    if (saved) return {videos:cleanCollection(JSON.parse(saved))};
  } catch { }
  return {videos:cleanCollection(defaultVideos)};
}
function saveCollection(edition) {
  activeVideos = cleanCollection(edition.videos);
  try {
    localStorage.setItem(collectionKey, JSON.stringify(activeVideos));
    return true;
  } catch { return false; }
}
'''
portable_share = '''
  share.addEventListener("click", () => {
    downloadEdition(cleanCollection(edition.videos));
    saved.textContent = "Le téléchargement du parcours avec tes vidéos est prêt.";
  });
'''
portable_download = r'''
const cleanTemplate = "<!doctype html>\n" + document.documentElement.outerHTML;
function downloadEdition(videos) {
  // Sérialiser la maquette initiale écarte les réponses, les résultats et le profil affiché.
  const source = new DOMParser().parseFromString(cleanTemplate, "text/html");
  source.getElementById("nr-default-videos").textContent = JSON.stringify(videos).replace(/</g,"\\u003c");
  const file = new Blob(["<!doctype html>\n", source.documentElement.outerHTML], {type:"text/html;charset=utf-8"});
  const link = document.createElement("a");
  const href = URL.createObjectURL(file);
  link.href = href;
  link.download = "Neuf-Regards.html";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
}
document.addEventListener("click", event => {
  const localFile = event.target.closest('a[download][href]');
  if (localFile && /neuf[-_]regards.*\.html(?:$|[?#])/i.test(localFile.getAttribute("href"))){
    event.preventDefault();
    let videos={};
    try { videos = modules.videos.getEdition(); } catch { }
    downloadEdition(videos);
  }
});
'''
def videos_offline(s):
    s = re.sub(r'const defaultVideos = \{\};\s*const collectionKey = [^;]+;', lambda _:portable_video_storage, s, count=1)
    start=s.index('function readCollection()')
    finish=s.index('function node(', start)
    s=s[:start]+portable_video_io+'\n'+s[finish:]
    s=changed(s, 'art.src = "assets/type-" + profile.id + ".webp";', 'art.src = portraitImages[profile.id];')
    s=changed(s, 'Associe un lien à chaque profil, puis copie le lien du parcours pour transmettre cette sélection à tes proches.', 'Associe un lien à chaque profil, puis télécharge le parcours pour transmettre ta sélection à tes proches. La lecture des vidéos nécessite une connexion.')
    s=changed(s, '"Copier le lien du parcours"', '"Télécharger mon parcours"')
    s=changed(s, 'Sélection prête pour cette visite. Copie son lien pour la conserver.', 'Sélection prête pour cette visite. Télécharge le parcours pour la conserver.')
    start=s.index('  share.addEventListener("click", async () => {')
    finish=s.index('  draw();', start)
    s=s[:start]+portable_share+s[finish:]
    s += '\nexport function getEdition(){return readCollection().videos;}'
    return s

def parcours_offline(s):
    # Seuls les exemples éditoriaux du site entrent dans le fichier à partager.
    # Le type choisi pendant la lecture sert à ouvrir la même fiche sur le site.
    examples, marker, _ = s.partition('export function renderParcours(')
    assert marker and 'const growthExamples =' in examples and 'const onlineSite =' in examples
    return examples + """
export function renderParcours(root, profiles, requestedType = null) {
  root.innerHTML = `<article class="guide wrap growth-page">
    <header><h1>Mon parcours personnel</h1>
      <p class="guide-lead">Quelle habitude aimerais-tu changer en famille ? Explore les pistes des neuf types et essaie le geste proposé.</p>
    </header>
    <section class="growth-examples" aria-labelledby="growth-title">
      <h2 id="growth-title">Mes pistes d’amélioration</h2>
      <label for="growth-type">Type à explorer</label><select id="growth-type"></select>
      <div id="growth-example"></div>
    </section>
    <section class="growth-account"><h2>Mon profil gratuit</h2>
      <p>Pour enregistrer tes pistes et les retrouver à ta prochaine visite, ouvre ton parcours sur le site.</p>
      <a class="action action-dark" id="growth-online">Ouvrir mon parcours sur le site</a>
    </section>
    <section class="growth-follow"><h2>Et le suivi ?</h2>
      <p>Un accompagnement payant facultatif sera proposé plus tard. Le tarif sera indiqué avant tout engagement.</p>
      <p>Le <a href="#test">test</a>, les <a href="#profils">portraits</a> et les <a href="#videos">vidéos</a> restent en accès libre.</p>
    </section>
  </article>`;
  const select = root.querySelector('#growth-type');
  for (const profile of profiles) {
    select.add(new Option('Type ' + profile.id + ' · ' + profile.name, String(profile.id)));
  }
  function display(type) {
    const profile = profiles.find(row => row.id === type);
    const { goals, practice } = growthExamples[type - 1];
    select.value = String(type);
    root.querySelector('#growth-example').innerHTML = `<div class="growth-portrait">
      <img src="${portraitImages[type]}" width="160" height="160" alt="">
      <div><h3>Type ${type} · ${profile.name}</h3>
      <ul>${goals.map(goal => '<li>' + goal + '</li>').join('')}</ul></div></div>
      <div class="growth-practice"><h4>Un geste à essayer aujourd’hui</h4><p>${practice}</p></div>`;
    root.querySelector('#growth-online').href = onlineSite + '#parcours-' + type;
  }
  display(requestedType || 1);
  select.addEventListener('change', () => {
    const type = Number(select.value);
    display(type);
    const hash = '#parcours-' + type;
    try { history.replaceState(history.state, '', hash); }
    catch { location.hash = hash; }
  });
}
"""

parts=[]
pics={str(i):uri(f'assets/type-{i}.webp') for i in range(1,10)}
parts.append('const portraitImages = '+jsjson(pics)+';')
posters={str(i):uri(f'assets/videos/type-{i:02}.jpg') for i in range(1,10)}
parts.append('window.NR_CAPSULE_POSTERS = '+jsjson(posters)+';')
parts.append('window.NR_CAPSULE_BASE = "https://neuf-regards-en-famille.netlify.app/assets/videos/";')
captions = {str(i):read(f'assets/videos/type-{i:02}.vtt') for i in range(1,10)}
parts.append('window.NR_CAPSULE_CAPTIONS = Object.fromEntries(Object.entries('+jsjson(captions)+').map(([id, text]) => [id, URL.createObjectURL(new Blob([text], {type:"text/vtt;charset=utf-8"}))]));')
parts.append('const modules = {};')
parts.append(portable_download)
import_rx=r"^import\s*\{([^}]+)\}\s*from\s*['\"]\./([a-z]+)\.js['\"];"
modules=['art','quiz','videos','spirit','radar','depth','detail','family','parcours','app']
for name in modules:
    s=read(name+'.js')
    if name=='videos':
        s=videos_offline(s)
    elif name=='parcours':
        s=parcours_offline(s)
    else:
        s=re.sub(r'assets/type-\$\{([^}]+)\}\.webp',r'${portraitImages[\1]}',s)
    if name=='app':
        data = jsjson(json.loads(read('profiles.json')))
        s=changed(s, "const res=await fetch('profiles.json');if(!res.ok)throw Error();profiles=await res.json();", 'profiles='+data+';')
    s=re.sub(import_rx,lambda m:f'const {{{m[1]}}} = modules.{m[2]};',s,flags=re.M)
    exports=re.findall(r'^export function (\w+)\(',s,re.M)
    s=re.sub(r'^export (function )',r'\1',s,flags=re.M)
    assert 'await fetch(' not in s and not re.search(r'^import ',s,re.M)
    parts.append('modules.'+name+' = (() => {\n'+s+'\nreturn {'+', '.join(exports)+'};\n})();')
script='\n'.join(parts)
assert not re.search(r'</script',script,re.I)
html=read('index.html')
html=re.sub(r' *<link rel="preload"[^>]+>\n','',html)
html=html.replace('href="assets/rose.svg"',f'href="{uri("assets/rose.svg")}"')
def stylesheet(m):
    s=read(m[1])
    s=re.sub(r'url\((["\']?)(assets/[\w./-]+)\1\)',lambda u:'url("'+uri(u[2])+'")',s)
    return '<style>\n'+s+'\n</style>'
html=re.sub(r'<link rel="stylesheet" href="([\w.-]+)">',stylesheet,html)
licenses='\n\n'.join(p.read_text() for p in (ROOT/'assets/fonts').glob('*license.txt'))
html=changed(html, '<script type="module" src="app.js"></script>', '<script type="application/json" id="nr-default-videos">{}</script>\n'+
    '<script type="text/plain" id="nr-font-licenses">'+licenses+'</script>\n<script type="module">\n'+script+'\n</script>')
assert 'src="app.js"' not in html and 'fetch(\'profiles.json\')' not in html
OUT.write_text(html)
print(f'{OUT}: {OUT.stat().st_size:,} octets. SHA-256 {hashlib.sha256(OUT.read_bytes()).hexdigest()}')
