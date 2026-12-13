function text(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function quotation(sentence) {
  const clean = String(sentence ?? '').trim();
  return /^(«|“|")/.test(clean) ? text(clean) : '« ' + text(clean) + ' »';
}

export function innerSection(profile) {
  const depth = profile.depth;
  if (!depth) return '';
  return `<section class="nd-pressure"><h2>Sous pression</h2>
    <div class="nd-pressure-layout">
      <div class="nd-voice"><h3>La petite voix intérieure</h3><blockquote>${quotation(depth.innerVoice)}</blockquote></div>
      <dl class="nd-pressure-notes"><div><dt>Le premier signe à repérer</dt><dd>${text(depth.earlySign)}</dd></div>
      <div><dt>Pour retrouver son équilibre</dt><dd>${text(depth.recovery)}</dd></div></dl>
    </div></section>`;
}

export function lifeSection(profile, profiles) {
  const depth = profile.depth;
  if (!depth) return '';
  const similar = profiles.find(other => other.id === Number(depth.similarId));
  const times = ['Jour 1', 'Jours 2 à 4', 'Jours 5 à 7'];
  const scenes = depth.contexts.map(context =>
    `<article class="nd-scene"><h3>${text(context.label)}</h3><p class="nd-prose">${text(context.scene)}</p>
      <p class="nd-response"><strong>Une réponse possible</strong>${text(context.response)}</p></article>`
  ).join('');
  const comparison = similar && Number.isInteger(similar.id) && similar.id >= 1 && similar.id <= 9
    ? `<section class="nd-block nd-comparison"><h2>Distinguer les types ${text(profile.id)} et ${text(similar.id)}</h2>
        <p class="nd-prose">${text(depth.sharedAction)}</p><p class="nd-prose">${text(depth.difference)}</p>
        <p class="nd-reflection"><strong>Une question pour y voir plus clair</strong>${text(depth.question)}</p>
        <a class="nd-textlink" href="#type-${similar.id}">Lire la fiche du type ${similar.id} · ${text(similar.name)}</a></section>`
    : '';
  return `<div class="nd-life"><section class="nd-block nd-situations"><h2>Trois scènes du quotidien</h2>
    <div class="nd-scene-grid">${scenes}</div></section>
    <section class="nd-block"><h2>Trouver les mots</h2>
      <div class="nd-speech-grid"><div class="nd-speech nd-help"><h3>Une phrase qui peut aider</h3><blockquote>${quotation(depth.say)}</blockquote></div>
      <div class="nd-speech nd-hurt"><h3>Une phrase qui peut blesser</h3><blockquote>${quotation(depth.avoid)}</blockquote></div></div>
      <p class="nd-explain">${text(depth.why)}</p>
      ${profile.collier ? `<a class="nd-textlink nc-inline" href="#type-${profile.id}/collier">Le Collier de la colombe · ${text(profile.collier.title)}</a>` : ''}</section>
    ${comparison}
    <section class="nd-block"><h2>À essayer cette semaine</h2><ol class="nd-week">
      ${depth.week.map((exercise, index) => `<li><strong>${text(times[index])}</strong><p class="nd-prose">${text(exercise)}</p></li>`).join('')}
    </ol></section></div>`;
}

const collierPDF = 'https://www.redecouvrirdieu.fr/bibliotheque/islam/livre/ibn-hazm/le-collier-de-la-colombe-ibn-hazm.pdf';

export function collierAdvice(profile) {
  const advice = profile.collier;
  if (!advice) return '';
  return `<article class="nc-advice">
    <header class="nc-advice-head">
      <p class="nc-kicker">Le Collier de la colombe · Mise en pratique</p>
      <h2>${text(advice.title)}</h2>
      <p class="nc-scene">${text(advice.scene)}</p>
    </header>
    <div class="nc-spread">
      <section class="nc-practice">
        <h3>Le geste à essayer</h3><p>${text(advice.action)}</p>
        <h3>Des mots pour le dire</h3><p class="nc-phrase">${quotation(advice.phrase)}</p>
      </section>
      <aside class="nc-book" aria-label="Source littéraire">
        <h3>Dans le livre</h3><p class="nc-chapter">${text(advice.chapter)}</p>
        <p>${text(advice.idea)}</p>
        <a href="${collierPDF}#page=${Number(advice.page)}" target="_blank" rel="noopener noreferrer">Lire le chapitre en français (PDF)</a>
      </aside>
    </div>
    <section class="nc-reflect"><h3>En fin de journée</h3><p>${text(advice.reflection)}</p></section>
    <a class="nd-textlink" href="#collier">Parcourir les neuf conseils</a>
  </article>`;
}

export function renderCollier(root, profiles) {
  const cards = profiles.filter(t => t.collier).map(t =>
    `<li><a class="nc-card" href="#type-${t.id}/collier">
      <img src="assets/type-${t.id}.webp" width="88" height="88" alt="">
      <span class="nc-card-copy"><span class="nc-card-type">Type ${t.id} · ${text(t.name)}</span><strong>${text(t.collier.title)}</strong></span>
    </a></li>`
  ).join('');
  root.innerHTML = `<article class="nc-collection wrap">
    <header class="nc-cover">
      <div class="nc-cover-title">
        <p class="nc-ar" lang="ar" dir="rtl">طوق الحمامة</p>
        <h1>Le Collier <em>de la colombe</em></h1>
        <p class="nc-byline">Ibn Hazm de Cordoue</p>
      </div>
      <div class="nc-cover-intro">
        <p>Dans l’Andalousie du XI<sup>e</sup> siècle, Ibn Hazm observe comment on aime, comment on se comprend d’un regard et comment on garde une confidence.</p>
        <p>Ces neuf exercices d’aujourd’hui s’inspirent de son livre. Choisis un geste pour une prochaine conversation, en couple ou en famille.</p>
        <a href="${collierPDF}#page=254" target="_blank" rel="noopener noreferrer">Consulter le sommaire du livre (PDF)</a>
      </div>
    </header>
    <section class="nc-directory" aria-labelledby="nc-directory-title"><h2 id="nc-directory-title">Quel geste aimerais-tu essayer ?</h2>
      <ul class="nc-list" role="list">${cards}</ul>
    </section>
  </article>`;
}
