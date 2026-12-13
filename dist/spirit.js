const verseQualities = [
  [1, "Revenir vers Allah"],
  [2, "Adorer"],
  [3, "Louer Allah"],
  [7, "Jeûner"],
  [5, "S’incliner"],
  [4, "Se prosterner"],
  [9, "Encourager le bien"],
  [8, "S’opposer au blâmable"],
  [6, "Respecter les limites"]
];

const verse = "التَّائِبُونَ الْعَابِدُونَ الْحَامِدُونَ السَّائِحُونَ الرَّاكِعُونَ السَّاجِدُونَ الْآمِرُونَ بِالْمَعْرُوفِ وَالنَّاهُونَ عَنِ الْمُنْكَرِ وَالْحَافِظُونَ لِحُدُودِ اللَّهِ ۗ وَبَشِّرِ الْمُؤْمِنِينَ";

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export function renderSpirit(root, profiles) {
  const qualities = verseQualities.map(([id, title]) => {
    const profile = profiles.find(item => item.id === id);
    if (!profile) return "";
    const { spiritual, name } = profile;
    return `<li><a class="esp-quality" href="#type-${id}/spiritualite">
      <span class="esp-type">Type ${id} <span aria-hidden="true">·</span> ${escapeHTML(name)}</span>
      <h3>${title}</h3>
      <p class="esp-arabic-term" dir="rtl" lang="ar">${escapeHTML(spiritual.arabic)}</p>
      <p class="esp-advice">${escapeHTML(spiritual.advice)}</p>
      <span class="esp-read">Lire la méditation<span class="esp-sr"> du type ${id}</span></span>
    </a></li>`;
  }).join("");

  root.innerHTML = `<article class="esp-page">
    <header class="esp-heading">
      <p class="esp-kicker">Spiritualité</p>
      <h1>Neuf qualités <em>à cultiver.</em></h1>
      <p>Un même verset pour neuf manières de réfléchir à sa relation à Allah et à ses proches.</p>
    </header>
    <aside class="eh-entry">
      <a href="#coeur">Soigner son cœur avec Ibn al-Qayyim</a>
      <p>Neuf exercices de rappel, de gratitude et de retour vers Allah à essayer dans ta journée.</p>
    </aside>
    <section class="esp-verse" aria-labelledby="esp-verse-label">
      <h2 id="esp-verse-label">Sourate At-Tawbah <span aria-hidden="true">·</span> Verset 112</h2>
      <p class="esp-arabic-full" dir="rtl" lang="ar">${verse}</p>
      <div class="esp-translation">
        <h3>Sens du verset</h3>
        <p>Ceux qui reviennent à Allah repentants, qui L’adorent, qui Le louent, qui jeûnent, qui s’inclinent, qui se prosternent, qui ordonnent le bien, qui interdisent le blâmable et qui respectent les limites fixées par Allah. Et annonce la bonne nouvelle aux croyants.</p>
      </div>
    </section>
    <section class="esp-meditations" aria-labelledby="esp-meditations-heading">
      <div class="esp-section-intro">
        <h2 id="esp-meditations-heading">De la prière <em>au geste.</em></h2>
        <p>Le verset passe de l’intimité de la prière à la vie avec les autres. Chacun peut cultiver les neuf qualités. Leur association aux profils est une proposition de méditation personnelle. Choisis la qualité que tu aimerais pratiquer aujourd’hui.</p>
      </div>
      <ol class="esp-list" role="list">${qualities}</ol>
    </section>
    <footer class="esp-sources">
      <h2>Pour revenir au texte</h2>
      <p>Le sens donné ici à <span dir="rtl" lang="ar">السَّائِحُونَ</span>, « ceux qui jeûnent », suit l’explication d’Ibn Kathîr.</p>
      <div><a href="https://quran.com/fr/le-repentir/112" target="_blank" rel="noopener noreferrer">Lire le verset sur Quran.com</a>
      <a href="https://quran.ksu.edu.sa/tafseer/katheer/sura9-aya112.html" target="_blank" rel="noopener noreferrer">Consulter le commentaire d’Ibn Kathîr <span>(arabe)</span></a></div>
    </footer>
  </article>`;
}

export function renderHeart(root, profiles) {
  const links = profiles.filter(t => Number.isInteger(t.id) && t.spiritual?.heart).map(t => {
    const id = Number(t.id);
    return `<li><a class="eh-card" href="#type-${id}/coeur">
      <img src="assets/type-${t.id}.webp" width="72" height="72" alt="">
      <span><span class="eh-card-type">Type ${id} · ${escapeHTML(t.name)}</span>
      <strong>${escapeHTML(t.spiritual.heart.title)}</strong></span></a></li>`;
  }).join('');

  root.innerHTML = `<article class="esp-page eh-index">
    <nav class="eh-crumb" aria-label="Fil d’Ariane"><a href="#spiritualite">Spiritualité</a></nav>
    <header class="eh-cover">
      <div><h1>Soigner son cœur <em>avec Ibn al-Qayyim</em></h1>
        <p>Comment remercier Allah pour un bienfait, traverser une épreuve ou revenir sur une parole blessante&nbsp;? Dans <cite>Al-Wābil al-Ṣayyib</cite>, Ibn al-Qayyim relie ces moments de la vie au souvenir d’Allah, le <em>dhikr</em>.</p></div>
      <aside class="eh-edition">
        <p class="eh-book-ar" lang="ar" dir="rtl">الوابل الصيّب</p>
        <p><cite>L’Averse providentielle de paroles salutaires</cite></p>
        <p class="eh-publisher">Traduit par ‘Issa Petit, éditions Sabil.</p>
        <a href="https://catalogue.bnf.fr/ark:/12148/cb44464759h" target="_blank" rel="noopener noreferrer">Retrouver l’édition française à la BnF</a>
      </aside>
    </header>
    <section class="eh-moments" aria-labelledby="eh-start"><h2 id="eh-start">Trois moments de la vie du cœur</h2>
      <p>Dans les premières pages du livre, Ibn al-Qayyim invite le lecteur à reconnaître ces trois occasions de se tourner vers Allah.</p>
      <dl>
        <div><dt>Quand un bienfait arrive</dt><dd>Remercier. Reconnaître ce qui nous est donné, en parler avec gratitude et en faire bon usage.</dd></div>
        <div><dt>Quand vient l’épreuve</dt><dd>Patienter. Laisser de la place à la peine et choisir avec soin la parole ou le geste qui va suivre.</dd></div>
        <div><dt>Après une faute</dt><dd>Demander pardon à Allah. Regarder avec honnêteté ce qui s’est passé pour pouvoir revenir vers Lui.</dd></div>
      </dl>
      <a href="https://ibnalqayim.net/read/al-wabil-al-sayyib/54" target="_blank" rel="noopener noreferrer">Lire l’introduction en arabe · p. 5–6</a>
    </section>
    <details class="eh-mirror"><summary>Pourquoi Ibn al-Qayyim parle-t-il de la « rouille » du cœur&nbsp;?</summary>
      <p>Il compare le cœur à un miroir qui se ternit. À force d’inattention ou de fautes, on peut finir par trouver juste un comportement qui fait du tort. Pour lui, deux gestes rendent au miroir sa clarté&nbsp;: se souvenir d’Allah et Lui demander pardon.</p>
      <a href="https://ibnalqayim.net/read/al-wabil-al-sayyib/141" target="_blank" rel="noopener noreferrer">Lire le passage sur le miroir en arabe · p. 92</a>
    </details>
    <section class="eh-directory" aria-labelledby="eh-choose"><h2 id="eh-choose">Quelle pratique te parle aujourd’hui&nbsp;?</h2>
      <p>Neuf Regards a écrit ces mises en situation et les a associées aux neuf profils. Tu peux choisir celle qui rejoint ta journée, quel que soit ton type.</p>
      <ul class="eh-cards" role="list">${links}</ul>
    </section>
    <footer class="eh-excerpt"><a href="https://islamhouse.com/fr/articles/77967/" target="_blank" rel="noopener noreferrer">Lire en français « Les avantages tirés du rappel d’Allah »</a><span>Extrait traduit par Cap Islam</span></footer>
  </article>`;
}

export function heartPractice(profile) {
  const heart = profile.spiritual?.heart;
  if (!heart) return '';
  const { passage } = heart;
  const pages = String(passage.pages).replace(/^pp?\.\s*/i, '');
  return `<section class="eh-practice" id="pratique-coeur" tabindex="-1" aria-labelledby="eh-practice-title">
    <header class="eh-practice-head">
      <p class="eh-author">Ibn al-Qayyim · La vie du cœur</p>
      <h2 id="eh-practice-title">${escapeHTML(heart.title)}</h2>
      <p class="eh-scene">${escapeHTML(heart.scene)}</p>
    </header>
    <div class="eh-columns">
      <div class="eh-daily">
        <h3>Aujourd’hui, à toi d’essayer</h3><p>${escapeHTML(heart.practice)}</p>
        <div class="eh-reminder"><h3>Un rappel à méditer</h3>
          <p class="eh-reminder-ar" lang="ar" dir="rtl">${escapeHTML(heart.reminderAr)}</p>
          <p class="eh-pronunciation" aria-label="Prononciation">${escapeHTML(heart.transliteration)}</p>
          <p class="eh-meaning">${escapeHTML(heart.reminder)}</p>
        </div>
      </div>
      <aside class="eh-reading"><h3>Dans le livre d’Ibn al-Qayyim</h3>
        <h4>${escapeHTML(passage.label)}</h4><p>${escapeHTML(passage.summary)}</p>
        <a href="${escapeHTML(passage.url)}" target="_blank" rel="noopener noreferrer">Lire le passage en arabe · p. ${escapeHTML(pages)}</a>
      </aside>
    </div>
    <div class="eh-evening"><h3>Une question pour ce soir</h3><p>${escapeHTML(heart.question)}</p></div>
    <a class="eh-back" href="#coeur">Parcourir les neuf pratiques du cœur</a>
  </section>`;
}
