import { renderProfileVideo } from './videos.js';
import { heartPractice } from './spirit.js';

import {radarFigure} from './radar.js';
import {innerSection, lifeSection, collierAdvice} from './depth.js';
const tabs = [
  ['portrait', 'Portrait'],
  ['quotidien', 'Au quotidien'],
  ['collier', 'Le Collier'],
  ['ailes', 'Ailes et flèches'],
  ['spiritualite', 'Spiritualité'],
  ['video', 'Vidéo']
];

function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function circlePoint(index, count, radius, cx, cy) {
  const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
  return {x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius};
}

function pointList(points) {
  return points.map(p => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ');
}

function traits(title, entries, mood) {
  return `<section class="ep-traits ep-traits-${mood}"><h3>${title}</h3><ul>${entries.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>`;
}

function portrait(profile) {
  return `<div class="ep-radar-lead">${radarFigure(profile)}</div>
    <div class="ep-portrait-story"><div><h2>Dans la vie de tous les jours</h2>
      <p class="ep-scene">${esc(profile.scene)}</p>
      <div class="ep-motives"><div><h3>Ce qui l’anime</h3><p>${esc(profile.motive)}</p></div><div><h3>Ce qu’il redoute</h3><p>${esc(profile.fear)}</p></div></div></div>
      <div class="ep-trait-pair">${traits('Ses qualités',profile.strengths,'plus')}${traits('Ses points de vigilance',profile.pitfalls,'watch')}</div>
    </div>${innerSection(profile)}
    <aside class="ep-action"><h3>Un geste à essayer</h3><p>${esc(profile.practice)}</p>
      <a href="#type-${profile.id}/quotidien">Découvrir les scènes et les exercices de la semaine</a>
      <p><a href="#parcours-${profile.id}">Explorer les pistes d’amélioration du type ${profile.id}</a></p></aside>`;
}

function arrows(from, to, endGap) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const d = Math.hypot(dx,dy), ux = dx/d, uy = dy/d;
  return `M${from.x+ux*17},${from.y+uy*17} L${to.x-ux*endGap},${to.y-uy*endGap}`;
}

export function ring(profile, profiles) {
  const i = profile.id;
  const prev = i === 1 ? 9 : i-1, next = i===9 ? 1 : i+1;
  const coords = Object.fromEntries(profiles.map(p => [p.id,circlePoint(p.id%9,9,108,155,148)]));
  const a = coords[prev], b = coords[next], c = coords[i];
  const {stress,growth} = profile.lines;
  const links = [[1,4,2,8,5,7,1],[9,3,6,9]].map(path => `<polyline points="${pointList(path.map(k=>coords[k]))}"/>`).join('');
  const nodes = profiles.map(p=>{
    const loc=coords[p.id];
    const role=p.id===i?'active':[prev,next].includes(p.id)?'wing':p.id===stress.to?'stress':p.id===growth.to?'growth':'other';
    return `<a href="#type-${p.id}" class="ep-node ep-node-${role}" aria-label="Type ${p.id}, ${esc(p.name)}"><title>Type ${p.id} · ${esc(p.name)}</title><circle cx="${loc.x}" cy="${loc.y}" r="16"/><text x="${loc.x}" y="${loc.y+5}" text-anchor="middle">${p.id}</text></a>`;
  }).join('');
  return `<figure class="ep-map"><h3>Les liens du type ${i}</h3><svg viewBox="0 0 310 296" aria-label="Ailes ${prev} et ${next}, flèche de tension vers ${stress.to}, flèche d’expansion vers ${growth.to}" role="group">
    <defs><marker id="ep-stress-tip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L7,3 L0,6 Z" fill="#aa543c"/></marker><marker id="ep-growth-tip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L7,3 L0,6 Z" fill="#487859"/></marker></defs>
    <g class="ep-map-base"><circle cx="155" cy="148" r="108"/>${links}</g>
    <path d="M${a.x},${a.y} A108 108 0 0 1 ${c.x},${c.y} A108 108 0 0 1 ${b.x},${b.y}" class="ep-map-wing"/>
    <path d="${arrows(c,coords[stress.to],20)}" class="ep-map-stress" marker-end="url(#ep-stress-tip)"/>
    <path d="${arrows(c,coords[growth.to],20)}" class="ep-map-growth" marker-end="url(#ep-growth-tip)"/>
    ${nodes}</svg><figcaption class="ep-legend"><span><i class="ep-key-wing"></i>Ailes</span><span><i class="ep-key-stress"></i>Tension</span><span><i class="ep-key-growth"></i>Expansion</span></figcaption></figure>`;
}

function connections(profile, profiles) {
  const i=profile.id, wingIds = [i===1?9:i-1,i===9?1:i+1];
  function linkedType(id){const person=profiles.find(p=>p.id===id);return `<a href="#type-${id}">Type ${id} · ${esc(person.name)}</a>`;}
  return `<div class="ep-link-grid"><div><h2>Les ailes et les flèches</h2>
    <p>Les ailes sont les deux types voisins sur le cercle. Elles peuvent nuancer la façon dont tu exprimes ta motivation principale.</p>
    <div class="ep-link-notes">${wingIds.map((id,k)=>`<article><h3>Aile ${id}</h3><p>${esc(profile.wings[k])}</p>${linkedType(id)}</article>`).join('')}</div>
    <h3 class="ep-underheading">Deux mouvements possibles</h3><p>Dans la lecture traditionnelle des flèches, une situation de tension ou de confiance peut faire apparaître certains traits d’un autre type. Observe lesquels te parlent.</p>
    <div class="ep-dir-list">${[['stress','Sous tension'],['growth','En confiance']].map(([key,title])=>{const dest=profile.lines[key];return `<article class="ep-dir-${key}"><h4>${title} · vers le ${dest.to}</h4><p>${esc(dest.text)}</p>${linkedType(dest.to)}</article>`;}).join('')}</div></div>
    ${ring(profile,profiles)}</div>`;
}

function spirit(profile) {
  const s = profile.spiritual, extra=s.additional;
  const info = profile.id===7 ? 'Ibn Kathîr interprète ici le terme arabe au sens de « ceux qui jeûnent ». ' : '';
  return `<div class="ep-spirit-grid"><article class="ep-verse"><div class="ep-verse-inner"><span class="ep-overline">Une qualité à méditer</span><p class="ep-ar" dir="rtl" lang="ar">${esc(s.arabic)}</p><p class="ep-meaning">${esc(s.meaning)}</p><p class="ep-ref">${esc(s.ref)} · extrait</p><a href="https://quran.com/fr/le-repentir/112" target="_blank" rel="noopener noreferrer">Lire le verset entier</a></div></article>
    <div class="ep-spirit-text"><h2>Le conseil spirituel</h2><p class="ep-scene">${esc(s.advice)}</p>
    <p><a href="#type-${profile.id}/coeur">Pratiquer aujourd’hui · ${esc(s.heart.title)}</a></p>
    <h3>Un autre verset à méditer</h3><p class="ep-extra-ar" dir="rtl" lang="ar">${esc(extra.arabic)}</p><p><strong>Sens en français.</strong> ${esc(extra.meaning)}</p><a href="${esc(extra.url)}" target="_blank" rel="noopener noreferrer">${esc(extra.ref)} · ${esc(extra.extent)}</a>
    <p class="ep-footnote">${info}Les neuf qualités du verset 112 s’adressent à tous les croyants. Leur rapprochement avec les neuf portraits est une proposition de méditation personnelle.</p></div></div>
    ${heartPractice(profile)}`;
}

export function renderDetail(root, profile, profiles, tab = 'portrait') {
  const i=profile.id;
  const following=profiles.find(p=>p.id===(i===9?1:i+1));
  const center=([8,9,1].includes(i)?'instinctif':[2,3,4].includes(i)?'émotionnel':'mental');
  const meanings = ['Un compas de traçage','Deux mains portant une pousse','Une montagne surmontée d’un fanion','Un coquillage spiralé','Une lunette astronomique','Un phare sur la côte','Un oiseau en plein vol','Un lion de profil','Un rameau d’olivier'];
  root.innerHTML=`<article class="ep-page"><div class="ep-wrap"><nav class="ep-back" aria-label="Fil d’Ariane"><a href="#profils">Les neuf profils</a><span aria-hidden="true">/</span><span>Type ${i}</span></nav>
    <header class="ep-intro"><div><p class="ep-kicker"><span>Type ${i}</span><b aria-hidden="true">·</b>Centre ${center}</p><h1>${esc(profile.name)}</h1><p class="ep-tagline">${esc(profile.tagline)}</p></div><img src="assets/type-${i}.webp" width="216" height="216" alt="${meanings[i-1]}"></header>
    <div class="ep-tabs" role="tablist" aria-label="Rubriques du profil">${tabs.map(([key,label],index)=>`<button role="tab" id="ep-tab-${key}" aria-controls="ep-panel-${key}" aria-selected="${index===0}" tabindex="${index===0?0:-1}" type="button">${label}</button>`).join('')}</div>
    ${tabs.map(([key],index)=>`<section class="ep-panel" id="ep-panel-${key}" role="tabpanel" aria-labelledby="ep-tab-${key}" tabindex="0"${index===0?'':' hidden'}></section>`).join('')}
    <footer class="ep-foot"><a href="#profils">Revenir aux neuf profils</a><a href="#type-${following.id}"><span>Portrait suivant</span>Type ${following.id} · ${esc(following.name)}</a></footer>
    </div></article>`;
  const panels=[...root.querySelectorAll('.ep-panel')], buttons=[...root.querySelectorAll('[role="tab"]')];
  const videoIndex = tabs.findIndex(([key]) => key === 'video');
  const sections = {
    portrait: () => portrait(profile),
    quotidien: () => lifeSection(profile,profiles),
    collier: () => collierAdvice(profile),
    ailes: () => connections(profile,profiles),
    spiritualite: () => spirit(profile)
  };
  function select(index, focus, remember = true) {
    const key = tabs[index][0];
    if (remember) {
      const hash = '#type-' + i + (index ? '/' + key : '');
      try { history.replaceState(history.state, '', hash); } catch { /* Certains lecteurs locaux restreignent l’historique. */ }
    }
    for (let n=0; n<tabs.length; n++) {
      buttons[n].setAttribute('aria-selected',String(index === n));
      buttons[n].tabIndex = index === n ? 0 : -1;
      panels[n].hidden = index !== n;
    }
    if (index !== videoIndex) panels[videoIndex].replaceChildren();
    if (!panels[index].hasChildNodes()) {
      if (key === 'video') renderProfileVideo(panels[index],profile);
      else panels[index].innerHTML = sections[key]();
    }
    if (focus) buttons[index].focus();
  }
  buttons.forEach((button,index)=>{
    button.addEventListener('click',()=>select(index,false));
    button.addEventListener('keydown',e=>{
      const target=({ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[e.key];
      if(target===undefined)return;
      e.preventDefault();select(target,true);
    });
  });
  const start = tabs.findIndex(([key]) => key === tab);
  select(Math.max(0, start), false, false);
}
