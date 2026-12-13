import {renderParcours} from './parcours.js';
import {icon, brand, chart} from './art.js';
import {renderQuiz} from './quiz.js';
import {renderDetail} from './detail.js';
import {renderVideos} from './videos.js';
import {renderSpirit, renderHeart} from './spirit.js';
import {renderFamily} from './family.js';
import {renderRadarAtlas} from './radar.js';
import {renderCollier} from './depth.js';

const root=document.querySelector('#main');
const menu=document.querySelector('#mobile-nav');
const trigger=document.querySelector('#menu-trigger');
const titles={parcours:'Mon parcours personnel',coeur:'Soigner son cœur avec Ibn al-Qayyim',collier:'Le Collier de la colombe',radars:'Les neuf radars',atelier:'L’atelier en famille',accueil:'L’ennéagramme en famille',profils:'Les neuf types',test:'Le test en 10 questions',spiritualite:'Spiritualité',videos:'Les neuf vidéos',reperes:'Repères et sources'};
const centers={
  tous:{label:'Tous',icon:'grid',description:''},
  instinctif:{label:'Instinctif',icon:'leaf',description:'Pour les types 8, 9 et 1, le premier repère est souvent une sensation dans le corps ou l’envie d’agir.'},
  emotionnel:{label:'Émotionnel',icon:'heart',description:'Pour les types 2, 3 et 4, la relation aux autres et l’image de soi orientent souvent le premier réflexe.'},
  mental:{label:'Mental',icon:'spark',description:'Pour les types 5, 6 et 7, les questions, les hypothèses et les possibilités viennent souvent en premier.'}
};
const center=id=>[8,9,1].includes(id)?'instinctif':id<=4?'emotionnel':'mental';
let chosen='tous';
let profiles=[];
let lastPage='';
const descriptions=['Cherche à agir avec justesse et à améliorer ce qui peut l’être.','Repère les besoins des autres et aime se rendre utile.','Transforme ses idées en projets et entraîne les autres.','Cherche les mots justes pour exprimer ce qui le touche.','Prend du recul pour observer, comprendre et approfondir.','Anticipe les difficultés et tient aux liens de confiance.','Découvre des possibilités et partage son goût de l’aventure.','Défend les siens et ose agir face à une injustice.','Écoute chaque point de vue pour préserver l’harmonie.'];
const tones=['#eee5d3','#e5ebdf','#e3eaf0','#f1e2d9','#e4e6d9','#e3e9e9','#efe7ce','#efe1d6','#e4eadb'];
document.querySelectorAll('[data-brand]').forEach(x=>x.innerHTML=brand());
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
function closeMenu(){menu.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-label','Ouvrir le menu');trigger.innerHTML=icon('menu');}
trigger.addEventListener('click',()=>{if(!menu.hidden){closeMenu();return;}menu.hidden=false;trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-label','Fermer le menu');trigger.innerHTML=icon('close');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();trigger.focus();}});
menu.addEventListener('click',closeMenu);
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();root.focus();});
function navigate(hash){if(location.hash===hash) route();else location.hash=hash;}
const eyebrow=(txt)=>'<div class="eyebrow"><span aria-hidden="true"></span>'+txt+'</div>';
function hero(){
 return `<section class="hero" aria-labelledby="home-title"><div class="hero-art" aria-hidden="true"></div><div class="hero-shade" aria-hidden="true"></div><div class="sky-wrap">${chart(profiles)}</div><div class="hero-copy">${eyebrow('L’ennéagramme en famille')}<h1 id="home-title">Neuf façons de<br><em>voir le monde.</em></h1><p>Un atlas illustré pour comprendre tes réflexes, explorer tes forces et mieux accueillir celles de tes proches.</p><div class="hero-actions"><a class="action action-gold" href="#test">${icon('compass',19)}Découvrir mon type</a><a href="#atelier" class="action action-glass">${icon('book',18)}<span class="wide-label">L’atelier en 10 min</span><span class="short-label">L’atelier</span></a></div></div></section>`;
}
function atlas(standalone=false){
 return `<section class="atlas ${standalone?'atlas-alone':''}" aria-labelledby="atlas-title"><div class="atlas-top"><div>${eyebrow('L’atlas des personnalités')}<${standalone?'h1':'h2'} id="atlas-title">Les neuf types</${standalone?'h1':'h2'}></div><div class="filters" role="group" aria-label="Filtrer par centre">${Object.entries(centers).map(([k,v])=>'<button data-center="'+k+'" type="button" aria-pressed="'+(k===chosen)+'">'+(k==='tous'?icon(v.icon,14):'')+v.label+'</button>').join('')}</div></div><p class="atlas-intro">Explore les profils en famille. Pour commencer, <a href="#videos">regarde un portrait en une minute</a> ou <a href="#radars">compare les neuf radars</a>.</p><div class="center-note" aria-live="polite"></div><div class="atlas-grid"></div></section>`;
}
function drawCards(){
 const grid=root.querySelector('.atlas-grid');if(!grid)return;
 const list=profiles.filter(x=>chosen==='tous'||center(x.id)===chosen);
 grid.innerHTML=list.map(t=>`<a href="#type-${t.id}" class="portrait-card" style="--wash:${tones[t.id-1]}"><div class="portrait-image"><span class="type-tag">Type ${t.id}</span><img src="assets/type-${t.id}.webp" width="418" height="418" alt="" loading="${t.id<=3?'eager':'lazy'}"></div><div class="card-copy"><span class="center-label">${icon(centers[center(t.id)].icon,14)}Centre ${centers[center(t.id)].label.toLowerCase()}</span><h3>${t.name}</h3><p>${descriptions[t.id-1]}</p></div></a>`).join('');
 root.querySelector('.center-note').textContent=centers[chosen].description;
 root.querySelectorAll('button[data-center]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.center===chosen)));
}
function wireAtlas(){drawCards();root.querySelector('.filters').addEventListener('click',e=>{const b=e.target.closest('button[data-center]');if(!b)return;chosen=b.dataset.center;drawCards();});}
function studyBanner(){
 return `<section class="study-banner"><span class="study-symbol">${icon('book',33)}</span><div>${eyebrow('Méditation coranique')}<h2>Les neuf qualités des croyants</h2><p>Médite le verset 112 de la sourate At-Tawbah, puis choisis <a href="#coeur">une pratique du cœur inspirée d’Ibn al-Qayyim</a> à essayer aujourd’hui.</p></div><a class="action action-dark" href="#spiritualite">Lire la méditation</a></section>`;
}
function guides(){
 const blocks=[
 ['Que signifie un « type » ?', 'Deux personnes peuvent faire le même geste pour des raisons différentes. L’une rend service parce qu’elle aime se sentir proche. L’autre veut que le travail soit bien fait. Le type est une piste pour examiner la raison qui revient le plus souvent chez soi.'],
 ['Comment lire les trois centres ?', 'Le centre instinctif regroupe les types 8, 9 et 1 autour du corps et de l’action. Le centre émotionnel rassemble les types 2, 3 et 4 autour des sentiments et du lien. Le centre mental réunit les types 5, 6 et 7 autour des pensées et de l’anticipation. Chacun fait appel aux trois.'],
 ['Que sont les ailes et les flèches ?', 'Les deux voisins d’un type, sur le cercle, sont ses ailes. Le type 1 a ainsi pour voisins le 9 et le 2. Les traits à l’intérieur du cercle, parfois appelés « pattes », relient chaque type à deux autres. Une lecture traditionnelle les associe aux réactions sous tension et aux ressources de croissance. Chaque portrait montre ces liens et propose des exemples.'],
 ['Comment lire la toile d’araignée ?', 'Chaque type a six axes qui lui sont propres. Ils forment trois couples entre une qualité et sa dérive possible. Les deux contours représentent la même scène vécue en équilibre et sous pression. Les valeurs de 1 à 5 illustrent ces deux situations. Une même personne peut réagir autrement, selon le jour et le contexte.'],
 ['Comment utiliser le test en famille ?', 'Réponds d’abord pour toi-même. Lis ensuite les deux ou trois portraits qui te parlent. Avec un proche, racontez chacun une situation où vous avez réagi différemment. Demande « Qu’est-ce qui comptait pour toi à ce moment-là ? » et laisse la personne choisir ses propres mots.']
 ];
 root.innerHTML=`<article class="guide wrap">${eyebrow('Prendre ses repères')}<h1>Comprendre l’ennéagramme</h1><p class="guide-lead">Quelques repères pour lire la carte et en discuter en famille.</p><div class="guide-sections">${blocks.map(([h,p])=>'<section><h2>'+h+'</h2><p>'+p+'</p></section>').join('')}<section><h2>Emporter le parcours</h2><p>Le fichier HTML réunit l’atelier guidé, les neuf portraits illustrés, les conseils inspirés d’Ibn Hazm, les pratiques du cœur d’après Ibn al-Qayyim et le questionnaire. Envoie-le à tes proches pour qu’ils puissent l’ouvrir dans un navigateur, même hors connexion. Les vidéos et les sources en ligne demandent une connexion.</p><a class="action action-dark" href="Neuf-Regards.html" download="Neuf-Regards.html">Télécharger le parcours</a></section><section><h2>Les sources du parcours</h2><p>Les conventions des ailes et des flèches suivent la présentation de l’Enneagram Institute. Les exemples, les notes des radars et les exercices ont été écrits pour ce parcours. La revue de Hook et ses collègues relève des résultats variables dans les études sur la fiabilité et la validité de l’ennéagramme. Les méditations s’appuient sur le verset 9,112 et la lecture d’Ibn Kathîr. Leur rapprochement avec les neuf portraits est une proposition pédagogique.</p><p>Dans <cite>Le Collier de la colombe</cite>, Ibn Hazm observe comment se manifestent l’amour et l’amitié. Nos neuf exercices transposent ses observations à la vie de famille. Chaque conseil renvoie au chapitre qui l’a inspiré. <a href="#collier">Parcourir les conseils</a>.</p><p>Les <a href="#coeur">pratiques du cœur</a> s’inspirent de <cite>L’Averse providentielle de paroles salutaires</cite> d’Ibn al-Qayyim. Chaque exercice indique les pages de l’édition arabe utilisées.</p><p class="source-links"><a href="https://www.enneagraminstitute.com/how-the-enneagram-system-works/">Enneagram Institute</a><a href="https://pubmed.ncbi.nlm.nih.gov/33332604/">Revue de la recherche sur l’ennéagramme</a><a href="https://quran.com/fr/le-repentir/112">At-Tawbah, verset 112</a><a href="https://quran.ksu.edu.sa/tafseer/katheer/sura9-aya112.html">Commentaire d’Ibn Kathîr</a></p></section></div></article>`;
}
function route(){
 if(!profiles.length)return;
 const hash=location.hash.slice(1).split('?')[0]||'accueil';
 const match=/^type-([1-9])(?:\/(portrait|quotidien|collier|ailes|spiritualite|coeur|video))?$/.exec(hash);
 const showHeart = match?.[2] === 'coeur';
 const radarMatch = /^radars(?:-([1-9]))?$/.exec(hash);
 const growthMatch = /^parcours(?:-([1-9]))?$/.exec(hash);
 const page=match?'detail':growthMatch?'parcours':radarMatch?'radars':Object.hasOwn(titles,hash)?hash:'accueil';
 closeMenu();
 const currentNav=match?'profils':page==='coeur'?'spiritualite':page;
 document.querySelectorAll('[data-nav]').forEach(link=>{if(link.dataset.nav===currentNav)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
 document.querySelector('.test-link').toggleAttribute('data-selected',page==='test');
 document.title=(match?profiles[Number(match[1])-1].name:titles[page])+' · Neuf Regards';
 if(page==='accueil'||page==='profils'){root.innerHTML='<div class="wrap">'+(page==='accueil'?hero():'')+atlas(page==='profils')+(page==='accueil'?studyBanner():'')+'</div>';wireAtlas();}
 else if(match)renderDetail(root,profiles[Number(match[1])-1],profiles,showHeart?'spiritualite':match[2]||'portrait');
 else if(growthMatch)renderParcours(root, profiles, growthMatch[1] ? Number(growthMatch[1]) : null);
 else if(radarMatch)renderRadarAtlas(root,profiles,Number(radarMatch[1]||1));
 else if(page==='collier')renderCollier(root,profiles);
 else if(page==='atelier')renderFamily(root,profiles);
 else if(page==='test')renderQuiz(root,navigate);
 else if(page==='spiritualite')renderSpirit(root,profiles);
 else if(page==='coeur')renderHeart(root,profiles);
 else if(page==='videos')renderVideos(root,profiles);
 else guides();
 if(showHeart) {
   const practice=root.querySelector('#pratique-coeur');
   practice.focus({preventScroll:true});
   practice.scrollIntoView({block:'start'});
 } else if(!(match&&lastPage==='type-'+match[1])){window.scrollTo(0,0);if(lastPage)root.focus({preventScroll:true});}
 lastPage=match?'type-'+match[1]:page;
}
window.addEventListener('hashchange',route);
window.addEventListener('nr-account-signed-out', () => {
  if (/^#parcours(?:-[1-9])?$/.test(location.hash)) route();
});
try {const res=await fetch('profiles.json');if(!res.ok)throw Error();profiles=await res.json();route();}
catch {root.innerHTML='<div class="guide wrap"><h1>Le carnet n’a pas pu se charger</h1><p>Vérifie ta connexion, puis actualise la page.</p><button class="action action-dark" type="button">Réessayer</button></div>';root.querySelector('button').onclick=()=>location.reload();}
