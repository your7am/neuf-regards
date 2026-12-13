// Configuration facultative pour publier des vidéos communes à tous les visiteurs.
// Associer à chaque numéro de type son URL YouTube, Vimeo ou de fichier vidéo.
const defaultVideos = {};
const collectionKey = "neuf-regards.video-collection.v1";
const typeIds = Array.from({ length: 9 }, (_, i) => String(i + 1));
const tones = ["#ede7d6","#e3e9de","#f1dfd4","#e6e3ed","#dee6e6","#e7e5d7","#f2e5cf","#efdfd3","#e4e9dc"];

function videoFrom(value) {
  if (typeof value !== "string" || value.length > 1800) return null;
  let url;
  try { url = new URL(value.trim()); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com") {
    const id = host === "youtu.be" ? parts[0]
      : parts[0] === "watch" ? url.searchParams.get("v")
      : ["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : "";
    if (!/^[\w-]{11}$/.test(id || "")) return null;
    return { kind: "embed", provider: "YouTube", url: "https://youtu.be/" + id, player: "https://www.youtube-nocookie.com/embed/" + id };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = host === "player.vimeo.com" && parts[0] === "video" ? parts[1] : parts[0];
    if (!/^\d{1,15}$/.test(id || "")) return null;
    const hash = (host === "vimeo.com" ? parts[1] : null) || url.searchParams.get("h") || "";
    if (hash && !/^[a-zA-Z0-9]{6,32}$/.test(hash)) return null;
    return { kind: "embed", provider: "Vimeo", url: "https://vimeo.com/" + id + (hash ? "/" + hash : ""), player: "https://player.vimeo.com/video/" + id + (hash ? "?h=" + hash : "") };
  }
  if (/\.(mp4|webm)$/i.test(url.pathname)) {
    return { kind: "file", provider: "Fichier vidéo", url: url.href, player: url.href };
  }
  return null;
}

function cleanCollection(input) {
  if (!input || Array.isArray(input) || typeof input !== "object") return {};
  const output = {};
  for (const id of typeIds) {
    const video = videoFrom(input[id]);
    if (video) output[id] = video.url;
  }
  return output;
}

function readCollection() {
  const page = new URL(window.location.href);
  if (page.searchParams.has("v")) {
    const packed = page.searchParams.get("v");
    try {
      if (!packed || packed.length > 36000 || !/^[\w-]+$/.test(packed)) throw Error();
      const raw = atob(packed.replace(/-/g, "+").replace(/_/g, "/"));
      const value = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
      if (value.version !== 1 || !value.videos || Array.isArray(value.videos) || typeof value.videos !== "object") throw Error();
      return { videos: cleanCollection(value.videos), shared: true };
    } catch { return { videos: {}, shared: true, invalid: true }; }
  }
  try {
    const local = localStorage.getItem(collectionKey);
    if (local !== null) return { videos: cleanCollection(JSON.parse(local)), shared: false };
  } catch { /* Les navigateurs privés peuvent bloquer le stockage. */ }
  return { videos: cleanCollection(defaultVideos), shared: false, catalog: true };
}

function editionUrl(collection, hash = "#videos") {
  const url = new URL(window.location.pathname, window.location.origin);
  const bytes = new TextEncoder().encode(JSON.stringify({version: 1, videos: cleanCollection(collection)}));
  const packed = btoa(Array.from(bytes, b => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  url.searchParams.set("v", packed);
  url.hash = hash;
  return url.href;
}

function saveCollection(edition) {
  try {
    if (edition.shared) {
      history.replaceState(history.state, "", editionUrl(edition.videos, location.hash));
    } else {
      localStorage.setItem(collectionKey, JSON.stringify(edition.videos));
    }
    return true;
  } catch { return false; }
}

function node(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = content;
  return el;
}

// Shared and local editions are snapshots. Only the default edition reads the common catalogue.
function hydrateCatalog(edition, mount, update) {
  if (!edition.catalog || document.getElementById("nr-default-videos")) return;
  import('./catalog.js').then(module => module.loadCatalog()).catch(() => ({unavailable:true})).then(result => {
    if (!mount.isConnected || !edition.catalog) return;
    if (result.videos) Object.assign(edition.videos, cleanCollection(result.videos));
    update(Boolean(result.unavailable));
  });
}

const publishedFilmBase = "https://neuf-regards-en-famille.netlify.app/assets/videos/";

function sourceFor(profile, value) {
  const name = "type-" + String(profile.id).padStart(2, "0");
  const file = name + ".mp4";
  const custom = videoFrom(value);
  const base = window.NR_CAPSULE_BASE || "assets/videos/";
  const url = new URL(base + file, document.baseURI).href;
  const audioEdition = "?v=studio-fr-2";
  const official = [publishedFilmBase + file, url];
  if (custom) {
    const address = new URL(custom.url);
    const edition = address.search;
    address.search = "";
    if (!official.includes(address.href) || !["", "?v=narration-fr-1", audioEdition].includes(edition)) return custom;
  }
  return {
    kind: "film",
    provider: "Neuf Regards",
    url: url + audioEdition,
    player: url + audioEdition,
    captions: window.NR_CAPSULE_CAPTIONS?.[profile.id] || new URL(base + name + ".vtt" + audioEdition, document.baseURI).href,
    poster: window.NR_CAPSULE_POSTERS?.[profile.id] || new URL(base + name + ".jpg", document.baseURI).href
  };
}

function player(profile, video) {
  const area = node("div", "nr-cinema");
  const frame = video.kind === "embed" ? node("iframe") : node("video");
  frame.setAttribute("aria-label", "Vidéo du type " + profile.id + " · " + profile.name);
  if (video.kind === "embed") {
    frame.title = profile.name + " sur " + video.provider;
    frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
  } else {
    frame.controls = true;
    frame.playsInline = true;
    frame.preload = video.kind === "film" ? "none" : "metadata";
    if (video.kind === "film") {
      frame.poster = video.poster;
      const captions = document.createElement("track");
      captions.kind = "captions";
      captions.label = "Français";
      captions.srclang = "fr";
      captions.src = video.captions;
      frame.append(captions);
    } else {
      frame.autoplay = true;
    }
  }
  frame.src = video.player;
  area.append(frame);
  return area;
}

function sourceLink(video, profile) {
  const link = node("a", "nr-video-source", "Ouvrir la vidéo");
  link.href = video.url;
  link.rel = "noopener noreferrer";
  link.target = "_blank";
  link.setAttribute("aria-label", "Ouvrir la vidéo du type " + profile.id + " dans un nouvel onglet");
  return link;
}

function capsuleText(profile, compact) {
  const {capsule, spiritual: {heart}} = profile;
  const details = node("details", "nr-capsule-text");
  const summary = node("summary", "", "Lire le texte de la vidéo");
  details.append(summary);
  const section = (title, items) => {
    const group = node("section", "nr-capsule-section");
    group.append(node(compact ? "h4" : "h3", "", title));
    if (Array.isArray(items)) {
      const list = node("ul");
      for (const item of items) list.append(node("li", "", item));
      group.append(list);
    } else {
      group.append(node("p", "", items));
    }
    details.append(group);
    return group;
  };
  if (capsule.narration?.length) {
    const [intro, ...paragraphs] = capsule.narration;
    const narration = section("La voix off", intro);
    for (const line of paragraphs) narration.append(node("p", "", line));
  }
  section("Ses qualités", profile.strengths);
  section("Sous pression", profile.pitfalls);
  const family = section("En famille", capsule.scene);
  if (capsule.dialogue) family.append(node("blockquote", "", "« " + capsule.dialogue + " »"));
  const practice = section(heart.title, capsule.practice);
  const reminder = node("p", "nr-capsule-reminder");
  const arabic = node("span", "", heart.reminderAr);
  arabic.dir = "rtl";
  arabic.lang = "ar";
  reminder.append(arabic, node("br"), document.createTextNode(heart.reminder));
  practice.append(reminder);
  const source = node("a", "nr-video-source", "Ibn al-Qayyim, Al-Wābil al-Ṣayyib, p. " + heart.passage.pages + " (édition arabe)");
  source.href = heart.passage.url;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  practice.append(source);
  section("Une question pour ce soir", capsule.question);
  return details;
}

function chapter(profile, value, compact = false) {
  const video = sourceFor(profile, value);
  const card = node("article", compact ? "nr-video-card nr-video-compact" : "nr-video-card");
  card.style.setProperty("--nr-thumb", tones[profile.id - 1]);
  const content = node("div", "nr-video-copy");
  const title = compact ? "La vidéo du profil" : profile.name;
  content.append(node("span", "nr-video-number", "Type " + profile.id), node(compact ? "h3" : "h2", "", title));
  const original = sourceLink(video, profile);
  if (video.kind === "film") {
    card.classList.add("nr-video-film");
    const area = player(profile, video);
    const frame = area.querySelector("video");
    frame.addEventListener("play", () => card.classList.add("nr-video-active"), {once: true});
    content.append(node("p", "nr-video-meta", "Voix française de synthèse · Abdel"), original);
    if (profile.capsule) content.append(capsuleText(profile, compact));
    frame.addEventListener("error", () => {
      const message = node("p", "nr-video-error", "La vidéo n’a pas pu être chargée. Tu peux lire le texte ci-dessous.");
      message.setAttribute("role", "status");
      content.insertBefore(message, original);
    }, {once: true});
    card.append(area, content);
    return card;
  }
  const thumb = node("div", "nr-video-thumb");
  const art = node("img");
  art.src = "assets/type-" + profile.id + ".webp";
  art.loading = "lazy";
  art.alt = "";
  art.width = 418;
  art.height = 418;
  thumb.append(art);
  const watch = node("button", "nr-play-action", "Voir la vidéo");
  watch.type = "button";
  watch.setAttribute("aria-label", "Voir la vidéo du type " + profile.id + " · " + profile.name);
  watch.addEventListener("click", () => {
    thumb.replaceWith(player(profile, video));
    card.classList.add("nr-video-active");
    watch.replaceWith(original);
    original.focus({preventScroll: true});
  });
  const alternative = node("p", "nr-original-film");
  const official = sourceLink(sourceFor(profile), profile);
  official.textContent = "Voir aussi le film de Neuf Regards";
  official.setAttribute("aria-label", "Ouvrir le film original de Neuf Regards, type " + profile.id + ", dans un nouvel onglet");
  alternative.append(official);
  content.append(watch, alternative);
  card.append(thumb, content);
  return card;
}

export function renderProfileVideo(root, profile) {
  const edition = readCollection();
  const previous = sourceFor(profile, edition.videos[profile.id]).url;
  const card = chapter(profile, edition.videos[profile.id], true);
  root.replaceChildren(card);
  hydrateCatalog(edition, card, () => {
    const next = edition.videos[profile.id];
    if (previous !== sourceFor(profile, next).url && !card.classList.contains("nr-video-active")) {
      card.replaceWith(chapter(profile, next, true));
    }
  });
}

export function renderVideos(root, profiles) {
  const edition = readCollection();
  const section = node("section", "nr-video-section");
  const intro = node("header", "nr-video-intro");
  const titles = node("div");
  titles.append(node("h1", "", "Les vidéos"), node("p", "", "Découvre les neuf types en famille. Chaque film présente des qualités, des points de vigilance, une scène du quotidien et un geste spirituel à essayer."));
  const settings = node("button", "nr-video-prepare", "Préparer mes vidéos");
  settings.type = "button";
  settings.setAttribute("aria-expanded", "false");
  settings.setAttribute("aria-controls", "nr-video-editor");
  intro.append(titles, settings);

  const editor = node("div", "nr-video-editor");
  editor.id = "nr-video-editor";
  editor.hidden = true;
  editor.append(node("h2", "", "Préparer mes vidéos"), node("p", "nr-editor-help", "Associe un lien à chaque profil, puis copie le lien du parcours pour transmettre cette sélection à tes proches."));
  const form = node("form", "nr-video-form");
  const profileLabel = node("label", "", "Profil");
  const select = node("select");
  for (const profile of profiles) {
    const option = node("option", "", "Type " + profile.id + " · " + profile.name);
    option.value = String(profile.id);
    select.append(option);
  }
  profileLabel.append(select);
  const urlLabel = node("label", "", "Adresse de la vidéo");
  const input = node("input");
  input.type = "url";
  input.placeholder = "https://…";
  input.setAttribute("aria-describedby", "nr-video-format");
  input.autocomplete = "off";
  input.maxLength = 1800;
  urlLabel.append(input);
  const save = node("button", "nr-video-save", "Enregistrer");
  save.type = "submit";
  form.append(profileLabel, urlLabel, save);
  const help = node("p", "nr-editor-help", "YouTube, Vimeo ou lien HTTPS vers un fichier MP4 ou WebM. Efface le lien puis enregistre pour retrouver le film de Neuf Regards.");
  help.id = "nr-video-format";
  const share = node("button", "nr-video-share", "Copier le lien du parcours");
  share.type = "button";
  const saved = node("p", "nr-editor-status");
  saved.setAttribute("role", "status");
  const manual = node("div", "nr-manual-share");
  const manualLabel = node("label", "", "Lien du parcours à copier");
  const manualInput = node("input");
  manualInput.type = "text";
  manualInput.readOnly = true;
  manualLabel.append(manualInput);
  manual.append(manualLabel);
  manual.hidden = true;
  editor.append(form, help, share, saved, manual);
  const grid = node("div", "nr-video-grid");
  const cards = new Map();
  const draw = (keepPlaying = false) => {
    for (const profile of profiles) {
      const value = edition.videos[profile.id];
      const url = sourceFor(profile, value).url;
      const current = cards.get(profile.id);
      if (current && (url === current.url || (keepPlaying && current.card.classList.contains("nr-video-active")))) continue;
      const card = chapter(profile, value);
      if (current) current.card.replaceWith(card);
      else grid.append(card);
      cards.set(profile.id, {url, card});
    }
  };
  let inputEdited = false;
  const syncUrl = () => {
    inputEdited = false;
    input.value = edition.videos[select.value] || "";
    input.setCustomValidity("");
  };
  syncUrl();
  select.addEventListener("change", syncUrl);
  input.addEventListener("input", () => {
    inputEdited = true;
    input.setCustomValidity("");
  });
  settings.addEventListener("click", () => {
    editor.hidden = !editor.hidden;
    settings.setAttribute("aria-expanded", String(!editor.hidden));
    if (!editor.hidden) select.focus();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const raw = input.value.trim();
    const parsed = videoFrom(raw);
    if (raw && !parsed) {
      input.setCustomValidity("Utilise un lien HTTPS vers une vidéo YouTube, Vimeo, MP4 ou WebM.");
      input.reportValidity();
      return;
    }
    edition.catalog = false;
    if (parsed) edition.videos[select.value] = parsed.url;
    else delete edition.videos[select.value];
    const persisted = saveCollection(edition);
    saved.textContent = persisted
      ? (parsed ? "Vidéo enregistrée" : "Lien retiré") + " pour le type " + select.value + "."
      : "Sélection prête pour cette visite. Copie son lien pour la conserver.";
    manual.hidden = true;
    syncUrl();
    draw();
  });
  share.addEventListener("click", async () => {
    const link = editionUrl(edition.videos);
    try {
      await navigator.clipboard.writeText(link);
      manual.hidden = true;
      saved.textContent = "Lien du parcours copié avec les vidéos enregistrées.";
    } catch {
      manual.hidden = false;
      manualInput.value = link;
      manualInput.focus();
      manualInput.select();
      saved.textContent = "Copie le lien sélectionné pour partager cette édition.";
    }
  });
  draw();
  section.append(intro);
  if (edition.invalid) section.append(node("p", "nr-editor-help", "Ce lien de sélection est illisible. Demande à la personne qui l’a préparé de le copier à nouveau."));
  section.append(editor, grid);
  root.replaceChildren(section);
  hydrateCatalog(edition, section, () => {
    if (!inputEdited) syncUrl();
    draw(true);
  });
}
