const growthExamples = [
  {
    goals: ['Reconnaître ce qui a été bien fait avant de proposer une correction.', 'Me donner le droit de terminer une tâche pourtant imparfaite.'],
    practice: 'Si ton enfant te montre un devoir, demande-lui de quelle partie il est fier. Prends le temps de regarder cette partie avec lui.'
  },
  {
    goals: ['Demander de l’aide quand je commence à fatiguer.', 'Vérifier de quel soutien mon proche a envie avant de le lui offrir.'],
    practice: 'Au moment de débarrasser, demande à une personne précise de prendre le relais sur une tâche. Laisse-lui le temps de répondre.'
  },
  {
    goals: ['Reconnaître la contribution de quelqu’un après une réussite.', 'Respecter l’heure de repos que je me suis fixée.'],
    practice: 'Après un projet mené à plusieurs, remercie une personne pour un geste précis. Dis-lui ce que son aide a rendu possible.'
  },
  {
    goals: ['Dire ce dont j’ai besoin quand je me sens incompris.', 'Accueillir la bonne nouvelle d’un proche même si je me sens déçu pour moi.'],
    practice: 'Lorsqu’un proche partage une bonne nouvelle, demande-lui quel moment lui a fait le plus plaisir. Écoute son récit jusqu’au bout.'
  },
  {
    goals: ['Partager une idée même si je la cherche encore.', 'Expliquer mon besoin de solitude et convenir d’un moment pour se retrouver.'],
    practice: 'Si une discussion te fatigue, propose une pause et une heure de reprise. Reviens vers la personne au moment convenu.'
  },
  {
    goals: ['Distinguer ce que je sais de ce que je redoute.', 'Prendre une petite décision avec les informations déjà disponibles.'],
    practice: 'Si un message reste sans réponse, écris un fait vérifiable puis une hypothèse. Choisis à quelle heure tu reprendras des nouvelles.'
  },
  {
    goals: ['Finir une activité avant d’en proposer une nouvelle.', 'Rester à l’écoute quand un proche parle d’un sujet difficile.'],
    practice: 'Lorsqu’un proche confie une peine, demande-lui s’il a envie d’en dire davantage. Attends sa réponse avant de proposer une sortie ou une solution.'
  },
  {
    goals: ['Demander l’avis des personnes concernées avant de décider.', 'Exprimer une inquiétude que je garde habituellement pour moi.'],
    practice: 'Pour la prochaine décision familiale, invite une personne discrète à donner son avis. Reformule ce que tu as compris avant de donner le tien.'
  },
  {
    goals: ['Dire ma préférence quand la famille me demande mon avis.', 'Aborder un désaccord qui compte pour moi.'],
    practice: 'Pour le prochain repas, propose le plat dont tu as envie. Laisse ensuite chacun exprimer sa préférence, y compris si elle diffère de la tienne.'
  }
];

const onlineSite = 'https://neuf-regards-en-famille.netlify.app/';

export function renderParcours(root, profiles, requestedType = null) {
  const offline = Boolean(document.getElementById('nr-default-videos'));
  const detail = document.createElement('article');
  detail.className = 'guide wrap growth-page';
  detail.innerHTML = `<header><h1>Mon parcours personnel</h1>
    <p class="guide-lead">Quelle habitude aimerais-tu changer en famille ? Explore les pistes des neuf types et choisis celles que tu veux travailler. Ton profil personnel est gratuit.</p></header>
    <section class="growth-examples" aria-labelledby="growth-title">
      <h2 id="growth-title">Mes pistes d’amélioration</h2>
      <label for="growth-type">Type à explorer</label><select id="growth-type"></select>
      <div id="growth-example"></div>
      <div id="growth-save"></div>
      <p class="growth-status" role="status" id="growth-save-status"></p>
    </section>
    <section class="growth-account" aria-label="Mon compte gratuit"></section>
    <section class="growth-follow"><h2>Et le suivi ?</h2>
    <p>Un accompagnement payant sera proposé plus tard, selon les pistes et les options que tu choisiras. Il sera facultatif. Tu connaîtras le tarif avant de t’engager.</p>
    <p>Le <a href="#test">test</a>, les <a href="#profils">portraits</a> et les <a href="#videos">vidéos</a> restent en accès libre.</p></section>`;
  root.replaceChildren(detail);

  const typeSelect = detail.querySelector('#growth-type');
  const example = detail.querySelector('#growth-example');
  const saveArea = detail.querySelector('#growth-save');
  const saveStatus = detail.querySelector('#growth-save-status');
  const accountArea = detail.querySelector('.growth-account');
  const drafts = new Map();
  let type = requestedType || 1;
  let connected = false;
  let connectionVersion = 0;
  let saved = null;
  let saving = false;
  let authMode = 'signup';
  let api;
  let touched = false;

  for (const profile of profiles) {
    typeSelect.add(new Option('Type ' + profile.id + ' · ' + profile.name, String(profile.id)));
  }
  function drawExample() {
    typeSelect.value = String(type);
    const profile = profiles.find(p => p.id === type);
    const {goals, practice} = growthExamples[type - 1];
    const chosen = drafts.get(type) || [];
    example.innerHTML = `<div class="growth-portrait">
      <img src="assets/type-${type}.webp" width="160" height="160" alt="">
      <div><h3 aria-live="polite">Type ${type} · ${profile.name}</h3>
      <fieldset class="growth-choices"><legend>${offline ? 'Exemples de pistes' : 'Pistes que j’aimerais travailler'}</legend>
        ${goals.map((goal, i) => {
          const id = type + '-' + (i ? 'b' : 'a');
          return offline ? `<p>${goal}</p>` : `<label class="growth-choice"><input type="checkbox" value="${id}" ${chosen.includes(id) ? 'checked' : ''}><span>${goal}</span></label>`;
        }).join('')}
      </fieldset></div></div>
      <div class="growth-practice"><h4>Un geste à essayer aujourd’hui</h4><p>${practice}</p></div>`;
    example.querySelectorAll('input').forEach(input => input.addEventListener('change', () => {
      touched = true;
      drafts.set(type, Array.from(example.querySelectorAll('input:checked'), el => el.value));
      saveStatus.textContent = '';
      drawSave();
    }));
    drawSave();
  }

  function drawSave() {
    if (offline) {
      saveArea.innerHTML = `<a class="action action-dark" href="${onlineSite}#parcours-${type}">Ouvrir mon parcours sur le site</a>`;
      return;
    }
    if (!connected) {
      saveArea.textContent = 'Crée ton profil ou connecte-toi pour enregistrer tes choix.';
      return;
    }
    const selected = drafts.get(type) || [];
    const same = saved && saved.type === type && saved.goals.length === selected.length && selected.every(goal => saved.goals.includes(goal));
    const replacing = saved && saved.type && saved.type !== type;
    saveArea.innerHTML = `${replacing ? `<p>En enregistrant le type ${type}, tu remplaceras le type ${saved.type} et ses pistes dans ton profil.</p>` : ''}
      <button class="action action-dark" type="button" ${saving || same ? 'disabled' : ''}>${same ? 'Pistes enregistrées' : saving ? 'Enregistrement…' : 'Enregistrer mon type et mes pistes'}</button>`;
    saveArea.querySelector('button').addEventListener('click', async () => {
      const version = connectionVersion;
      const targetType = type;
      saving = true;
      saveStatus.textContent = '';
      drawSave();
      try {
        const result = await api.savePlan(targetType, [...selected]);
        if (detail.isConnected && version === connectionVersion) {
          saved = result;
          if (targetType === type) saveStatus.textContent = 'Ton parcours a été enregistré.';
        }
      } catch (e) {
        if (detail.isConnected && version === connectionVersion) saveStatus.textContent = e.message;
      } finally {
        if (version === connectionVersion) {
          saving = false;
          drawSave();
        }
      }
    });
  }

  typeSelect.addEventListener('change', () => {
    type = Number(typeSelect.value);
    touched = true;
    saveStatus.textContent = '';
    drawExample();
    const hash = '#parcours-' + type;
    try { history.replaceState(history.state, '', hash); }
    catch { location.hash = hash; }
  });

  function openPlan(plan, code) {
    connected = true;
    connectionVersion++;
    saved = plan;
    if (plan.type) {
      if (!drafts.has(plan.type)) drafts.set(plan.type, plan.goals);
      if (!requestedType && !touched) type = plan.type;
    }
    drawExample();
    showMember(code);
  }

  function showGuest(message = '') {
    const signingIn = authMode === 'signin';
    accountArea.innerHTML = `<h2>${signingIn ? 'Retrouver mon profil' : 'Créer mon profil gratuit'}</h2>
      <p>${signingIn ? 'Saisis le code privé reçu à la création de ton profil.' : 'Tu recevras un code privé qui te permettra de retrouver ton profil sur un autre appareil. Garde-le en lieu sûr.'}</p>
      <form class="growth-form">
        ${signingIn ? '<label for="growth-code">Code d’accès privé</label><input id="growth-code" name="code" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>' : ''}
        <label class="growth-remember"><input name="remember" type="checkbox"> Rester connecté sur cet appareil</label>
        <button class="action action-dark" type="submit">${signingIn ? 'Me connecter' : 'Créer mon profil gratuit'}</button>
      </form>
      <button class="growth-text-button" type="button" data-switch>${signingIn ? 'Créer un nouveau profil gratuit' : 'J’ai déjà un code · Me connecter'}</button>
      <p class="growth-status" role="status"></p>`;
    const form = accountArea.querySelector('form');
    const status = accountArea.querySelector('[role=status]');
    const toggle = accountArea.querySelector('[data-switch]');
    status.textContent = message;
    toggle.addEventListener('click', () => {
      authMode = signingIn ? 'signup' : 'signin';
      showGuest();
      accountArea.querySelector(signingIn ? 'button[type="submit"]' : 'input[name="code"]').focus();
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true;
      toggle.disabled = true;
      const remember = form.elements.remember.checked;
      status.textContent = signingIn ? 'Connexion en cours…' : 'Création du profil…';
      try {
        if (signingIn) {
          const plan = await api.signInAccount(form.elements.code.value.trim(), remember);
          if (detail.isConnected) openPlan(plan);
        } else {
          const {plan, code} = await api.signUpAccount(remember);
          if (detail.isConnected) openPlan(plan, code);
        }
      } catch (e) {
        status.textContent = e.message;
      } finally {
        button.disabled = false;
        toggle.disabled = false;
      }
    });
  }

  function showMember(code) {
    accountArea.innerHTML = `<h2>Mon compte gratuit</h2>
      ${code ? `<div class="growth-key"><h3>Conserve ton code d’accès</h3>
        <p>Ce code permet de lire et de modifier ton profil. Copie-le maintenant dans ton gestionnaire de mots de passe ou note-le en lieu sûr.</p>
        <label for="growth-new-code">Mon code privé</label>
        <input id="growth-new-code" type="text" readonly autocomplete="off" spellcheck="false">
        <div><button class="growth-text-button" type="button" data-copy>Copier mon code</button>
        <button class="growth-text-button" type="button" data-hide>J’ai conservé mon code</button></div>
        ${saved?.type ? '' : '<p>Après avoir noté ton code, choisis tes pistes puis appuie sur « Enregistrer mon type et mes pistes ».</p>'}</div>` :
        '<p>Ton profil est ouvert sur cet appareil.</p><button class="growth-text-button" type="button" data-reveal>Afficher mon code</button>'}
      <button class="growth-text-button" type="button" data-logout>Me déconnecter</button>
      <p class="growth-status" role="status"></p>`;
    const status = accountArea.querySelector('[role=status]');
    if (code) {
      const field = accountArea.querySelector('#growth-new-code');
      field.value = code;
      field.focus();
      accountArea.querySelector('[data-copy]').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code);
          status.textContent = 'Ton code a été copié.';
        } catch {
          field.focus();
          field.select();
          status.textContent = 'Le code est sélectionné. Utilise la commande Copier de ton appareil.';
        }
      });
      accountArea.querySelector('[data-hide]').addEventListener('click', () => {
        showMember();
        (saveArea.querySelector('button:not(:disabled)') || typeSelect).focus();
      });
    }
    accountArea.querySelector('[data-reveal]')?.addEventListener('click', () => {
      const current = api.currentAccountCode();
      if (current) showMember(current);
      else startAccount();
    });
    accountArea.querySelector('[data-logout]').addEventListener('click', async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await api.signOutAccount();
        connectionVersion++;
        connected = false;
        saved = null;
        drafts.clear();
        type = requestedType || 1;
        touched = false;
        saving = false;
        authMode = 'signin';
        saveStatus.textContent = '';
        showGuest('Tu es déconnecté.');
        drawExample();
      } catch (e) {
        status.textContent = e.message;
        button.disabled = false;
      }
    });
  }

  function showRetry(message, retry) {
    accountArea.innerHTML = '<h2>Mon compte gratuit</h2><p role="status"></p><button class="growth-text-button" type="button">Réessayer</button>';
    accountArea.querySelector('p').textContent = message;
    accountArea.querySelector('button').addEventListener('click', retry, {once:true});
  }

  async function startAccount() {
    accountArea.innerHTML = '<p role="status">Vérification de la connexion…</p>';
    try {
      api = await import('./account.js');
      const plan = await api.accountSession();
      if (!detail.isConnected) return;
      if (plan) openPlan(plan);
      else showGuest();
    } catch (e) {
      showRetry(api ? e.message : 'Le compte est momentanément inaccessible. Tu peux toujours explorer les pistes.', startAccount);
    }
  }

  drawExample();
  if (offline) {
    accountArea.innerHTML = '<p>L’espace personnel est accessible en ligne. Tu peux consulter les neuf exemples dans cette version téléchargeable.</p>';
  } else {
    startAccount();
  }
}
