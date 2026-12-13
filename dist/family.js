import {ring} from './detail.js';

const steps = ['Le geste', 'Le cercle', 'Le dialogue'];
const storageKey = 'neuf-regards.atelier-famille.v1';
const options = {
  intention: [
    ['« La personne qui a cuisiné mérite de se reposer. »', 'Ici, Amel remarque surtout la fatigue d’une autre personne. Demande-lui quel coup de main lui ferait plaisir, à elle aussi.'],
    ['« Si je commence tout de suite, on aura vite terminé. »', 'Ici, Amel pense surtout à faire avancer les choses. Qu’est-ce qui changerait pour elle si le rangement attendait un peu ?'],
    ['« Tout le monde s’agace. Une pause nous fera du bien. »', 'Ici, Amel est surtout attentive à l’ambiance. En quittant la table, cherche-t-elle du calme pour elle-même ou pour le groupe ?']
  ],
  ailes: [
    ['Le 2 et le 4', 'Oui. Le 2 et le 4 entourent le 3 sur le cercle. Dans le modèle, leurs traits peuvent nuancer le portrait du 3.'],
    ['Le 6 et le 9', 'Le 6 et le 9 rejoignent le 3 par des traits intérieurs. Pour trouver ses ailes, suis le bord du cercle : le 2 et le 4 l’entourent.']
  ],
  confiance: [
    ['Vers le 9', 'Le trajet du 3 vers le 9 illustre ici une réaction sous tension. La flèche de confiance relie le 3 au 6.'],
    ['Vers le 6', 'Oui. Dans cette lecture, le 3 peut s’appuyer sur la coopération et la confiance du 6. Son trajet sous tension mène au 9.']
  ]
};

function freshState() {
  return {step: 0, intention: null, ailes: null, confiance: null};
}
function loadState() {
  const state = freshState();
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (!saved || typeof saved !== 'object') return state;
    for (const [key, choices] of Object.entries(options)) {
      if (Number.isInteger(saved[key]) && choices[saved[key]]) state[key] = saved[key];
    }
    const last = state.intention === null ? 0 : state.ailes === null || state.confiance === null ? 1 : 2;
    if (Number.isInteger(saved.step)) state.step = Math.max(0, Math.min(last, saved.step));
  } catch { /* La lecture du parcours reste possible sans stockage. */ }
  return state;
}
function saveState(state) {
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Le navigateur peut restreindre le stockage. */ }
}
function canAdvance(state) {
  return state.step === 0 ? state.intention !== null : state.ailes !== null && state.confiance !== null;
}
function choices(state, key, label) {
  return `<fieldset class="nf-choices"><legend>${label}</legend>
    <div class="nf-options">${options[key].map(([text], index) =>
      `<label class="nf-choice"><input type="radio" name="${key}" value="${index}"${state[key] === index ? ' checked' : ''}><span>${text}</span></label>`
    ).join('')}</div>
    <p class="nf-feedback" data-feedback="${key}" aria-live="polite">${options[key][state[key]]?.[1] || ''}</p>
  </fieldset>`;
}
function firstScreen(state) {
  return `<div class="nf-story"><h3>Dimanche, après le dîner</h3><p>La famille discute encore. Amel se lève et commence à débarrasser la table. De ta place, tu vois ce qu’elle fait. Qu’est-ce qui a pu la décider ?</p></div>
    ${choices(state, 'intention', 'Choisis une pensée possible pour Amel.')}
    <p class="nf-note">Essaie plusieurs réponses. Pour connaître la raison d’Amel, il faudrait lui poser la question.</p>`;
}
function secondScreen(state, profiles) {
  return `<div class="nf-map-grid"><div><p>Prends le type 3, le battant. Sur le bord du cercle, ses deux voisins sont ses <strong>ailes</strong>. À l’intérieur, deux <strong>flèches</strong> illustrent des réactions possibles sous tension ou en confiance.</p>
    ${choices(state, 'ailes', 'Quels numéros sont les ailes du 3 ?')}
    ${choices(state, 'confiance', 'Dans la lecture traditionnelle, où mène sa flèche de confiance ?')}</div>
    <div class="nf-map">${ring(profiles.find(p => p.id === 3), profiles)}</div></div>`;
}
function thirdScreen() {
  return `<p>Reprenez une situation récente à deux, par exemple un repas, un service rendu ou un désaccord. Si tu fais l’exercice seul, réponds pour toi.</p>
    <ol class="nf-conversation"><li><strong>Racontez le geste.</strong><span>Décrivez chacun ce que vous avez vu ou entendu. Gardez les intentions pour la suite.</span></li>
    <li><strong>Échangez les rôles.</strong><span>Demande « Qu’est-ce qui comptait pour toi à ce moment-là ? » Écoute, puis reformule et laisse l’autre te corriger.</span></li></ol>
    <aside class="nf-spirit"><div><span class="nf-ar" lang="ar" dir="rtl">الْحَامِدُونَ</span><strong>Ceux qui louent Allah</strong></div><p>Cette qualité d’At-Tawbah (9, 112) invite chacun à la gratitude. Pensez à un bienfait reçu aujourd’hui, louez Allah pour ce bienfait, puis remerciez la personne qui y a contribué.</p><a href="#type-3/spiritualite">Lire la méditation sur la louange</a></aside>
    <p class="nf-note">Pour votre prochaine conversation, <a href="#collier">choisissez un geste inspiré du <cite>Collier de la colombe</cite></a>.</p>`;
}
export function renderFamily(root, profiles) {
  let state = loadState();
  const content = [
    ['Un geste, plusieurs intentions', '3 min', () => firstScreen(state)],
    ['Lire les ailes et les flèches', '3 min', () => secondScreen(state, profiles)],
    ['Écouter la raison de l’autre', '4 min', thirdScreen]
  ];
  function draw(focusHeading = false) {
    const [heading, duration, body] = content[state.step];
    root.innerHTML = `<article class="nf-family">
      <header class="nf-header"><p class="nf-eyebrow">Atelier en famille · 10 minutes</p><h1>Découvrir l’ennéagramme <em>à deux.</em></h1><p>Un geste à observer, une carte à lire, une conversation à essayer. Tu peux aussi suivre cet atelier seul.</p></header>
      <ol class="nf-progress" aria-label="Progression de l’atelier">${steps.map((text, index) =>
        `<li${index === state.step ? ' aria-current="step"' : ''} class="${index < state.step ? 'nf-done' : ''}"><span>${index + 1}</span> ${text}</li>`
      ).join('')}</ol>
      <section class="nf-step" aria-labelledby="nf-step-title"><p class="nf-eyebrow">Étape ${state.step + 1} sur 3 · ${duration}</p><h2 tabindex="-1" id="nf-step-title">${heading}</h2>${body()}</section>
      <div class="nf-controls">${state.step ? '<button class="nf-back" data-back type="button">Étape précédente</button>' : '<a href="#accueil" class="nf-back">Accueil</a>'}
      ${state.step < 2 ? `<button class="nf-next" data-next type="button"${canAdvance(state) ? '' : ' disabled'}>${state.step ? 'Passer au dialogue' : 'Observer le cercle'}</button>` : '<a class="nf-next" href="#test">Passer au test de 10 questions</a>'}</div>
      ${state.step === 2 ? '<button class="nf-reset" data-restart type="button">Recommencer l’atelier</button>' : ''}
      </article>`;
    root.querySelectorAll('.nf-choice input').forEach(input => input.addEventListener('change', () => {
      const key = input.name, index = Number(input.value);
      state[key] = index;
      root.querySelector(`[data-feedback="${key}"]`).textContent = options[key][index][1];
      root.querySelector('[data-next]').disabled = !canAdvance(state);
      saveState(state);
    }));
    root.querySelector('[data-back]')?.addEventListener('click', () => changeStep(state.step - 1));
    root.querySelector('[data-next]')?.addEventListener('click', () => {
      if (canAdvance(state)) changeStep(state.step + 1);
    });
    root.querySelector('[data-restart]')?.addEventListener('click', () => {
      state = freshState();
      changeStep(0);
    });
    if (focusHeading) {
      const title = root.querySelector('#nf-step-title');
      title.focus({preventScroll:true});
      title.scrollIntoView({block:'start'});
    }
  }
  function changeStep(index) {
    state.step = index;
    saveState(state);
    draw(true);
  }
  draw();
}
