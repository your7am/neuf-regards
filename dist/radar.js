function escapeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
}

const chartCenter = {x: 196, y: 140};
const radius = 101;
const axisCount = 6;

function point(index, distance) {
  const angle = -Math.PI / 2 + index * 2 * Math.PI / axisCount;
  return {
    x: (chartCenter.x + distance * Math.cos(angle)).toFixed(2),
    y: (chartCenter.y + distance * Math.sin(angle)).toFixed(2)
  };
}

function polygon(points) {
  return points.map(p => p.x + ',' + p.y).join(' ');
}

function axisText(label, index) {
  const x = [196, 335, 335, 196, 57, 57][index];
  const y = [17, 81, 200, 267, 200, 81][index];
  const words = label.split(/\s+/);
  const lines = label.length > 12 && words.length > 1 ?
    [words.slice(0, -1).join(' '), words.at(-1)] : [label];
  return '<text class="nr3-axis-label" x="'+x+'" y="'+(y - (lines.length - 1) * 7)+'" text-anchor="middle">'+
    lines.map((line, i) => '<tspan x="'+x+'" dy="'+(i ? 15 : 0)+'">'+escapeText(line)+'</tspan>').join('')+'</text>';
}

function shape(axes, key) {
  const points = axes.map((axis, i) => point(i, Number(axis[key]) * radius / 5));
  const markers = points.map(({x,y}) => key === 'balanced'
    ? '<circle cx="'+x+'" cy="'+y+'" r="3.15"/>'
    : '<path d="M'+x+' '+(Number(y)-4)+'l4 4-4 4-4-4z"/>').join('');
  return '<g class="nr3-series nr3-'+key+'"><polygon points="'+polygon(points)+'"/><g class="nr3-markers">'+markers+'</g></g>';
}

function chart(axes, name) {
  const rings = [1,2,3,4,5].map(level =>
    '<polygon points="'+polygon(axes.map((_,i)=>point(i,radius*level/5)))+'"/>').join('');
  const tickLabels = [1,3,5].map(level =>
    '<text x="'+(chartCenter.x+6)+'" y="'+(chartCenter.y-radius*level/5+3)+'">'+level+'</text>').join('');
  const spokes = axes.map((_, i) => {
    const p = point(i, radius);
    return '<path d="M'+chartCenter.x+' '+chartCenter.y+'L'+p.x+' '+p.y+'"/>';
  }).join('');
  return '<svg class="nr3-chart" viewBox="0 0 392 282" role="img" aria-label="'+
    escapeText('Radar. '+name+'. Les deux contours et leurs valeurs sont détaillés après le graphique.')+'">'+
    '<g class="nr3-rings">'+rings+spokes+'</g>'+shape(axes,'balanced')+shape(axes,'pressure')+'<g class="nr3-scale-text">'+tickLabels+'</g>'+
    axes.map((axis,i)=>axisText(axis.label,i)).join('')+'</svg>';
}

function traitRow(axis, isStrength) {
  return '<li class="nr3-trait"><div class="nr3-line"><span class="nr3-kind">'+(isStrength?'Qualité':'Fragilité')+'</span>'+
    '<strong>'+escapeText(axis.label)+'</strong><span class="nr3-scores">'+
    '<span class="nr3-score-good"><i aria-hidden="true"></i><span class="nr3-sr">À l’équilibre, </span>'+Number(axis.balanced)+'<span class="nr3-sr"> sur 5</span></span>'+
    '<span class="nr3-score-pressure"><i aria-hidden="true"></i><span class="nr3-sr">Sous pression, </span>'+Number(axis.pressure)+'<span class="nr3-sr"> sur 5</span></span></span></div>'+
    '<p class="nr3-example">'+escapeText(axis.example)+'</p></li>';
}

export function radarFigure(profile) {
  const axes = profile.radarAxes;
  const title = 'Radar du type '+profile.id;
  const scene = profile.radarScene || {};
  const legend = [['nr3-key-bal','À l’équilibre',scene.balanced],['nr3-key-pr','Sous pression',scene.pressure]].map(([key,label,description]) =>
    '<div><span><i class="'+key+'" aria-hidden="true"></i>'+label+'</span>'+
    (description ? '<p class="nr3-context">'+escapeText(description)+'</p>' : '')+'</div>').join('');
  const pairs = [0,2,4].map(start =>
    '<ul class="nr3-pair" aria-label="'+escapeText(axes[start].label+' et '+axes[start+1].label)+'">'+
    traitRow(axes[start],true)+traitRow(axes[start+1],false)+'</ul>').join('');
  return '<figure class="nr3-radar"><figcaption class="nr3-fighead"><h2>'+title+'</h2>'+
    '<p>La toile illustre deux situations possibles pour '+escapeText(profile.name.toLowerCase())+'. Chaque qualité est associée à une fragilité qui peut apparaître sous pression.</p></figcaption>'+
    '<div class="nr3-figure-body"><div class="nr3-visual"><div class="nr3-plot">'+chart(axes,profile.name)+
    '<p class="nr3-scale">Du centre vers le bord, de <b>1</b> (discret) à <b>5</b> (très présent). Les valeurs illustrent les scènes décrites.</p></div>'+
    '<div class="nr3-legend">'+legend+'</div></div>'+
    '<div class="nr3-pairs"><h3>Qualités et fragilités associées</h3>'+pairs+'</div></div></figure>';
}

export function renderRadarAtlas(root, profiles, selectedId=1) {
  const profile = profiles.find(p=>p.id === Number(selectedId)) || profiles[0];
  const links = profiles.map(p => '<a href="#radars-'+p.id+'" aria-label="'+
    escapeText('Type '+p.id+' · '+p.name)+'"'+(p.id===profile.id?' aria-current="page"':'')+'>'+
    '<span class="nr3-index">'+p.id+'</span><span class="nr3-name">'+escapeText(p.name)+'</span></a>').join('');
  root.innerHTML = '<article class="nr3-atlas wrap"><header class="nr3-intro"><h1>Les radars des neuf types</h1>'+
    '<p>Choisis un type pour voir comment il peut réagir au calme et sous pression. Ces portraits servent de support de discussion en famille.</p></header>'+
    '<div class="nr3-atlas-layout"><nav class="nr3-nav" aria-label="Choisir le radar d’un type">'+links+'</nav>'+
    '<section class="nr3-selection"><header class="nr3-selection-head"><div><p>Type '+profile.id+'</p><h2>'+escapeText(profile.name)+'</h2></div>'+
    '<a href="#type-'+profile.id+'">Lire la fiche complète</a></header>'+radarFigure(profile)+'</section></div></article>';
}
