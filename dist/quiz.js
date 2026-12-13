const profiles = [
  null,
  ["Le perfectionniste", "Est-ce le souci de faire ce qui me paraît juste qui me guide, même lorsque personne ne regarde ?"],
  ["L’aidant", "Quand je rends service, est-ce aussi une façon de me sentir proche des autres et de compter pour eux ?"],
  ["Le battant", "Quelle importance est-ce que j’accorde au fait d’atteindre mon but et de voir mes efforts reconnus ?"],
  ["Le sensible", "À quel point ai-je besoin de mettre quelque chose de personnel et de vrai dans ce que je fais ?"],
  ["L’observateur", "Est-ce que je préfère d’abord comprendre par moi-même et préserver un peu d’espace avant de m’engager ?"],
  ["Le loyal", "Quand j’hésite, est-ce avant tout pour vérifier à quoi et à qui je peux me fier ?"],
  ["L’enthousiaste", "Quand une situation devient pénible, à quelle vitesse est-ce que je cherche une nouvelle possibilité ?"],
  ["Le protecteur", "À quel point le besoin de garder la main sur mes décisions et de défendre les miens influence-t-il mes choix ?"],
  ["Le médiateur", "Quand tout le monde exprime son avis, m’arrive-t-il de perdre de vue le mien pour préserver l’entente ?"]
];

const questions = [
  {
    title: "Tu prépares un repas de famille. Quelle pensée te vient en premier ?",
    options: [
      ["J’aimerais tenir mes engagements et soigner ce qui m’a été confié.", [1]],
      ["Qui aurait besoin d’un coup de main, même sans oser le demander ?", [2]],
      ["J’ai envie d’y mettre une touche personnelle qui raconte quelque chose de nous.", [4]],
      ["Je tiens à ce que chacun puisse prendre sa place, même face aux plus imposants.", [8]]
    ]
  },
  {
    title: "Un proche te parle d’un projet encore flou. Qu’as-tu envie de lui proposer ?",
    options: [
      ["Prendre une tâche à ma charge pour lui montrer qu’il peut compter sur moi.", [2]],
      ["Choisir un premier objectif concret dont il pourra être fier.", [3]],
      ["Examiner ensemble comment fonctionne son idée avant de se lancer.", [5]],
      ["L’écouter tranquillement, en lui laissant le temps de trouver sa propre voie.", [9]]
    ]
  },
  {
    title: "Un imprévu bouleverse ta journée. Qu’est-ce qui t’aide à retrouver tes repères ?",
    options: [
      ["Choisir ce que je peux encore accomplir et m’y mettre.", [3]],
      ["Prendre un instant pour nommer ce que cette situation me fait vivre.", [4]],
      ["Vérifier sur quoi je peux compter et préparer une solution de secours.", [6]],
      ["Revenir au principe qui me paraît juste pour décider de la suite.", [1]]
    ]
  },
  {
    title: "Tu repenses à une belle soirée. Quel moment a le plus de chances de te rester ?",
    options: [
      ["Une conversation où j’ai pu exprimer quelque chose de très personnel.", [4]],
      ["Un échange qui m’a enfin fait comprendre un sujet qui m’intriguait.", [5]],
      ["Une idée spontanée qui nous a entraînés dans une aventure inattendue.", [7]],
      ["L’instant où quelqu’un s’est confié et où j’ai senti que ma présence l’aidait.", [2]]
    ]
  },
  {
    title: "On te propose un week-end à plusieurs. Qu’aimerais-tu savoir avant de dire oui ?",
    options: [
      ["Aurai-je assez d’espace et de temps pour souffler à mon rythme ?", [5]],
      ["Le transport est-il assuré, et qui pourra-t-on appeler en cas de souci ?", [6]],
      ["Pourrai-je décider librement de ce qui me concerne une fois sur place ?", [8]],
      ["Qu’aimerions-nous accomplir ensemble pour que ce séjour soit réussi ?", [3]]
    ]
  },
  {
    title: "Tu t’investis dans une activité de groupe. Qu’est-ce qui te donne envie de continuer ?",
    options: [
      ["La confiance qui se construit quand chacun tient parole.", [6]],
      ["Toutes les pistes qu’on peut encore explorer ensemble.", [7]],
      ["L’entente qui me permet de me sentir à ma place avec les autres.", [9]],
      ["La liberté d’exprimer ma sensibilité et de créer à ma façon.", [4]]
    ]
  },
  {
    title: "Un désaccord éclate dans la famille. Quel est ton premier mouvement ?",
    options: [
      ["Imaginer une autre possibilité qui nous redonne de l’élan.", [7]],
      ["Dire franchement ce que je pense et intervenir si quelqu’un se fait écraser.", [8]],
      ["Rappeler l’engagement ou la règle qui me semble juste pour chacun.", [1]],
      ["Prendre du recul pour comprendre comment le désaccord a commencé.", [5]]
    ]
  },
  {
    title: "On te demande un service au dernier moment. Que te demandes-tu d’abord ?",
    options: [
      ["Est-ce que je me sens libre de dire oui ou de poser ma limite ?", [8]],
      ["Comment répondre en préservant la bonne entente entre nous ?", [9]],
      ["De quoi cette personne a-t-elle vraiment besoin de ma part ?", [2]],
      ["Ai-je assez d’informations pour promettre quelque chose que je pourrai tenir ?", [6]]
    ]
  },
  {
    title: "Tu disposes enfin d’un après-midi libre. Quelle envie l’emporte ?",
    options: [
      ["Suivre mon rythme et, si quelqu’un passe, partager un moment paisible.", [9]],
      ["M’occuper enfin de cette chose que je m’étais engagé à bien terminer.", [1]],
      ["Faire avancer un projet et pouvoir mesurer le chemin parcouru.", [3]],
      ["Essayer quelque chose de nouveau, quitte à changer d’idée en route.", [7]]
    ]
  },
  {
    title: "Quand tu prends une décision importante, à quoi reviens-tu le plus souvent ?",
    options: [
      ["À mon ressenti instinctif. Qu’est-ce qui me paraît juste, quelle limite ai-je envie de poser ?", [8, 9, 1]],
      ["À ce qui me touche. Qu’est-ce que ce choix dit de moi et de mes liens avec les autres ?", [2, 3, 4]],
      ["Aux possibilités que j’imagine. Que faut-il comprendre ou prévoir avant d’avancer ?", [5, 6, 7]]
    ]
  }
];

const storageKey = "enneagramme-famille.quiz.v1";
const freshState = () => ({ step: 0, answers: Array(questions.length).fill(null), done: false });

function loadState() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (!saved || !Array.isArray(saved.answers) || saved.answers.length !== questions.length) return freshState();
    const valid = saved.answers.every((value, i) => value === null ||
      (Number.isInteger(value) && value >= -1 && value < questions[i].options.length));
    if (!valid) return freshState();
    const firstUnanswered = saved.answers.indexOf(null);
    const furthest = firstUnanswered === -1 ? questions.length - 1 : firstUnanswered;
    const step = Number.isInteger(saved.step) ? Math.min(furthest, Math.max(0, saved.step)) : 0;
    return { answers: saved.answers, step, done: saved.done === true && firstUnanswered === -1 };
  } catch {
    return freshState();
  }
}

function persist(state) {
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}

function getScores(answers) {
  const values = Array(profiles.length).fill(0);
  answers.forEach((value, i) => {
    if (value === null || value < 0) return;
    questions[i].options[value][1].forEach(type => { values[type] += 1; });
  });
  return values;
}

function guide() {
  return `<details class="eq-guide">
    <summary>Comment les résultats sont-ils calculés ?</summary>
    <p>Dans les neuf premières situations, chaque type apparaît quatre fois. Chaque réponse choisie lui donne un point. La dernière question explore les trois centres de l’ennéagramme. Ta réponse ajoute un point à chacun des trois types du centre choisi. Une hésitation laisse les scores tels quels.</p>
    <p>Un profil peut donc obtenir jusqu’à cinq points. Les écarts servent à choisir des portraits à lire. Ce questionnaire de découverte n’a pas fait l’objet d’une validation psychométrique.</p>
  </details>`;
}

function markHeading(root) {
  const heading = root.querySelector(".eq-title");
  const area = root.querySelector(".eq-shell");
  if (area && area.getBoundingClientRect().top < 0) area.scrollIntoView({ block: "start" });
  heading?.focus({ preventScroll: true });
}

export function renderQuiz(root, navigate) {
  let state = loadState();

  function questionView(focus = false) {
    const { step, answers } = state;
    const question = questions[step];
    const current = answers[step];
    const choices = question.options.map(([label], value) => ({ label, value }));
    choices.push({ label: "J’hésite ou aucune réponse ne me ressemble.", value: -1 });
    root.innerHTML = `<section class="eq-shell" aria-label="Questionnaire de découverte">
      <div class="eq-top"><span>Le questionnaire</span><span>Question ${step + 1} sur ${questions.length}</span></div>
      <progress class="eq-progress" aria-label="Questions déjà parcourues" max="${questions.length}" value="${step}"></progress>
      <h1 class="eq-title" id="eq-question" tabindex="-1">${question.title}</h1>
      <p class="eq-instruction">Choisis la réaction qui te ressemble le plus au quotidien.</p>
      <form class="eq-form">
        <fieldset aria-labelledby="eq-question">
          ${choices.map(({ label, value }) => `<label class="eq-choice${value === -1 ? " eq-neutral" : ""}">
            <input type="radio" name="eq-answer" value="${value}" ${current === value ? "checked" : ""}>
            <span>${label}</span>
          </label>`).join("")}
        </fieldset>
        <div class="eq-actions">
          ${step > 0 ? '<button class="eq-back" data-back type="button">Précédent</button>' : '<span></span>'}
          <button type="submit" class="eq-primary" ${current === null ? "disabled" : ""}>${step === questions.length - 1 ? "Découvrir mon résultat" : "Continuer"}</button>
        </div>
      </form>
      ${guide()}
    </section>`;
    const form = root.querySelector("form");
    form.addEventListener("change", event => {
      if (event.target.name !== "eq-answer") return;
      state.answers[step] = Number(event.target.value);
      form.querySelector('[type="submit"]').disabled = false;
      persist(state);
    });
    root.querySelector("[data-back]")?.addEventListener("click", () => {
      state.step -= 1;
      persist(state);
      questionView(true);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (state.answers[step] === null) return;
      if (step < questions.length - 1) {
        state.step += 1;
        persist(state);
        questionView(true);
      } else {
        state.done = true;
        persist(state);
        resultView(true);
      }
    });
    if (focus) markHeading(root);
  }

  function resultView(focus = false) {
    const scores = getScores(state.answers);
    const types = profiles.slice(1).map((_, i) => i + 1).sort((a, b) => scores[b] - scores[a] || a - b);
    const highest = scores[types[0]];
    const leaders = types.filter(type => scores[type] === highest);
    const answered = state.answers.slice(0, -1).filter(value => value >= 0 && value !== null).length;
    const thin = answered < 3 || leaders.length === types.length;
    const heading = thin ? "Ton profil reste ouvert" : leaders.length > 1 ? "Plusieurs portraits à explorer" : `Une piste à explorer : ${profiles[leaders[0]][0]}`;
    const lead = thin
      ? (answered < 3 ? "Tu as choisi une réaction précise dans moins de trois situations. Il reste trop peu d’indices pour dégager une piste." : "Les neuf profils obtiennent le même score. Une situation vécue pourra t’aider à reconnaître la motivation qui revient le plus souvent.")
      : leaders.length > 1
        ? `Ces ${leaders.length} profils arrivent à égalité avec ${highest} point${highest > 1 ? "s" : ""} sur 5. Repense à un choix récent et compare tes raisons d’agir en lisant les questions ci-dessous.`
        : `Ce portrait ressort avec ${highest} point${highest > 1 ? "s" : ""} sur 5. Pour voir s’il te correspond, confronte sa motivation à une décision que tu as réellement prise.`;
    const comparison = thin ? "" : `<div class="eq-results">${leaders.map(type => `<article class="eq-result-card">
      <p class="eq-type">Type ${type}</p><h2>${profiles[type][0]}</h2><p>${profiles[type][1]}</p>
      <div class="eq-discovery-links"><a class="eq-profile-link" href="#type-${type}">Lire le portrait du type ${type}</a><a class="eq-profile-link" href="#radars-${type}">Voir son radar illustré</a></div>
    </article>`).join("")}</div>`;
    root.innerHTML = `<section class="eq-shell eq-outcome" aria-label="Résultat du questionnaire">
      <div class="eq-top"><span>Le questionnaire</span><span>10 sur 10</span></div>
      <progress class="eq-progress" aria-label="Questionnaire terminé" max="10" value="10"></progress>
      <h1 class="eq-title" tabindex="-1">${heading}</h1>
      <p class="eq-intro">${lead}</p>
      ${comparison}
      <p class="eq-next-path"><a class="eq-profile-link" href="${!thin && leaders.length === 1 ? '#parcours-' + leaders[0] : '#parcours'}">Explorer des pistes d’amélioration</a></p>
      <details class="eq-guide eq-rank"><summary>Voir mes neuf scores</summary>
        <ul>${types.map(type => `<li><a href="#type-${type}">Type ${type} · ${profiles[type][0]}</a><strong>${scores[type]} / 5</strong></li>`).join("")}</ul>
      </details>
      ${guide()}
      <div class="eq-actions"><button type="button" class="eq-back" data-review>Revoir mes réponses</button>
      <button type="button" class="eq-primary" data-restart>Recommencer</button></div>
    </section>`;
    root.querySelector("[data-review]").addEventListener("click", () => {
      state.step = 0;
      state.done = false;
      persist(state);
      questionView(true);
    });
    root.querySelector("[data-restart]").addEventListener("click", () => {
      state = freshState();
      persist(state);
      questionView(true);
    });
    root.querySelectorAll('a[href^="#type-"]').forEach(link => link.addEventListener("click", event => {
      if (!navigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
      event.preventDefault();
      navigate(link.getAttribute("href"));
    }));
    if (focus) markHeading(root);
  }

  if (state.done) resultView(); else questionView();
}
