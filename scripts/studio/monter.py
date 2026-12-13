"""Synchroniser les cartes et les sous-titres avec les mots de la nouvelle voix."""
import bisect
import difflib
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
import textwrap
import unicodedata
import urllib.request
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

FILMS = Path("dist/assets/videos")
SORTIE = Path("build/studio")
CARTES = (0, 7.5, 15.5, 23.5, 35.5, 53.5)
MOTS = re.compile(r"[^\W_]+", re.UNICODE)


def faire(*args):
    return subprocess.run(list(map(str, args)), check=True, text=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def ffmpeg(*args):
    try:
        return faire("ffmpeg", "-nostdin", "-hide_banner", "-y", *args)
    except subprocess.CalledProcessError as exc:
        raise RuntimeError(exc.stderr[-4000:]) from exc


def sonder(fichier):
    return json.loads(faire("ffprobe", "-v", "error", "-show_streams",
                            "-show_format", "-of", "json", fichier).stdout)


def normaliser(mot):
    return "".join(c for c in unicodedata.normalize("NFD", mot.casefold())
                   if not unicodedata.combining(c))


def reperes(paragraphes, enregistrement, modele):
    # Comparer les unités lexicales permet d'afficher le texte édité avec ses vrais
    # noms et accents tout en empruntant les instants des mots effectivement prononcés.
    mots, plages = [], []
    for phrase in paragraphes:
        debut = len(mots)
        mots.extend(normaliser(m.group()) for m in MOTS.finditer(phrase))
        plages.append((debut, len(mots)))
    transcrits, instants = [], []
    amorti = 0.0
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin", "-i", str(enregistrement),
                                   "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"])
    echantillons = np.frombuffer(pcm, dtype="<f4")
    segments, _ = modele.transcribe(echantillons, language="fr", beam_size=4,
                                    word_timestamps=True, condition_on_previous_text=False)
    for segment in segments:
        for mot in segment.words or []:
            unites = [normaliser(m.group()) for m in MOTS.finditer(mot.word)]
            for i, unite in enumerate(unites):
                debut = max(amorti, mot.start + (mot.end - mot.start) * i / len(unites))
                fin = max(debut, mot.start + (mot.end - mot.start) * (i + 1) / len(unites))
                transcrits.append(unite)
                instants.append((debut, fin))
                amorti = fin
    if not transcrits:
        raise ValueError("Aucune parole reconnue")
    ancres = {}
    correspondance = difflib.SequenceMatcher(None, mots, transcrits, autojunk=False)
    for i, j, longueur in correspondance.get_matching_blocks():
        for offset in range(longueur):
            ancres[i + offset] = instants[j + offset]
    taux = len(ancres) / len(mots)
    taux_sections = [sum(i in ancres for i in range(a,b))/(b-a) for a,b in plages]
    print("Accord du texte avec la voix", round(taux, 2), "par carte",
          [round(v, 2) for v in taux_sections], flush=True)
    if taux < .71 or min(taux_sections) < .49:
        raise ValueError("Correspondance insuffisante pour synchroniser la narration")
    numeros = sorted(ancres)
    duree = float(sonder(enregistrement)["format"]["duration"])
    resultat = []
    for i in range(len(mots)):
        if i in ancres:
            resultat.append(ancres[i])
            continue
        j = bisect.bisect_left(numeros, i)
        precedent = numeros[j-1] if j else -1
        suivant = numeros[j] if j < len(numeros) else len(mots)
        debut = ancres[precedent][1] if precedent >= 0 else max(0, ancres[suivant][0] - suivant * .22)
        fin = ancres[suivant][0] if suivant < len(mots) else min(duree, debut + (suivant-precedent-1) * .22)
        pas = max(0,fin-debut) / max(1, suivant-precedent-1)
        resultat.append((debut + (i-precedent-1)*pas, debut + (i-precedent)*pas))
    return plages, resultat, duree


def horloge(secondes):
    ms = max(0, round(secondes*1000))
    heures, ms = divmod(ms, 3600000)
    minutes, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
    return f"{heures:02}:{minutes:02}:{sec:02}.{ms:03}"


def sous_titres(paragraphes, plages, instants, cible, duree):
    cues = []
    for paragraphe, (base, limite) in zip(paragraphes, plages):
        groupes, morceaux, longueur = [], [], 0
        for part in paragraphe.split():
            if morceaux and longueur + len(part) > 74 and MOTS.search(part):
                groupes.append(morceaux)
                morceaux, longueur = [], 0
            morceaux.append(part)
            longueur += len(part) + 1
            # Finir après la ponctuation, si la phrase est déjà assez longue.
            if longueur >= 29 and re.search(r"[.!?…][»”]?$", part):
                groupes.append(morceaux)
                morceaux, longueur = [], 0
        if morceaux:
            if groupes and not MOTS.search(" ".join(morceaux)):
                groupes[-1].extend(morceaux)
            else:
                groupes.append(morceaux)
        index = base
        for groupe in groupes:
            ligne = " ".join(groupe)
            n = len(MOTS.findall(ligne))
            if not n:
                continue
            debut, fin = instants[index][0], instants[index+n-1][1]
            index += n
            texte = "\n".join(textwrap.wrap(ligne, width=41, break_long_words=False,
                                           break_on_hyphens=False))
            cues.append((debut, fin, texte))
        assert index == limite
    vtt = ["WEBVTT", ""]
    for i, (debut, fin, texte) in enumerate(cues):
        prochain = cues[i+1][0] if i+1 < len(cues) else duree
        fin = min(max(fin+.12, debut+.30), prochain, duree)
        if fin <= debut:
            raise ValueError("Sous-titre vide")
        vtt.extend([f"{horloge(debut)} --> {horloge(fin)}", texte, ""])
    cible.write_text("\n".join(vtt), encoding="utf-8")


def volume(piste):
    mesure = ffmpeg("-i", piste, "-vn", "-af",
                    "loudnorm=I=-17:TP=-1.5:LRA=9:print_format=json",
                    "-f", "null", "-").stderr
    mesures = json.loads(mesure[mesure.rindex("{"):mesure.rindex("}")+1])
    if not math.isfinite(float(mesures["input_i"])):
        raise ValueError("La narration est silencieuse")
    param = dict(measured_I="input_i", measured_LRA="input_lra",
                 measured_TP="input_tp", measured_thresh="input_thresh", offset="target_offset")
    return "loudnorm=I=-17:TP=-1.5:LRA=9:linear=true:" + ":".join(
        f"{cle}={mesures[val]}" for cle,val in param.items())


def monter(numero, paragraphes, audio, modele):
    nom = f"type-{int(numero):02}"
    with tempfile.TemporaryDirectory() as dossier:
        piste = Path(dossier) / "narration.mp3"
        requete = urllib.request.Request(audio, headers={"User-Agent":"Neuf-Regards-Studio/1"})
        with urllib.request.urlopen(requete, timeout=90) as source, piste.open("wb") as cible:
            shutil.copyfileobj(source, cible)
        plages, instants, duree_voix = reperes(paragraphes, piste, modele)
        # Les changements de carte tombent dans la respiration qui sépare deux idées.
        separations = [0]
        for (_, fin), (debut, _) in zip(plages, plages[1:]):
            separations.append((instants[fin-1][1]+instants[debut][0])/2)
        duree = math.ceil((duree_voix+0.8)*25) / 25
        separations.append(duree)
        if any(b-a < 1.2 for a,b in zip(separations,separations[1:])):
            raise ValueError("Une carte serait trop courte")
        original = FILMS / (nom+".mp4")
        vtt, film = SORTIE/(nom+".vtt"), SORTIE/(nom+".mp4")
        sous_titres(paragraphes, plages, instants, vtt, duree)
        temps_source = [*CARTES, float(sonder(original)["format"]["duration"])]
        filtres = ["[0:v]split=6"+ "".join(f"[s{i}]" for i in range(6))]
        for i in range(6):
            a, b = temps_source[i:i+2]
            longueur = separations[i+1] - separations[i]
            facteur = longueur/(b-a)
            filtres.append(f"[s{i}]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{facteur:.9f},"
                           f"fps=25,tpad=stop_mode=clone:stop_duration=0.12,trim=duration={longueur:.6f},"
                           f"setpts=PTS-STARTPTS[v{i}]")
        filtres.append("".join(f"[v{i}]" for i in range(6))+"concat=n=6:v=1:a=0[picture]")
        filtres.append("[1:a]"+volume(piste)+f",aresample=48000,apad,atrim=duration={duree}[voice]")
        ffmpeg("-i", original, "-i", piste, "-i", vtt, "-filter_complex_threads", "2",
               "-filter_complex", ";".join(filtres),
               "-map", "[picture]", "-map", "[voice]", "-map", "2:s:0",
               "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "19",
               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "144k", "-ac", "1",
               "-c:s", "mov_text", "-metadata:s:s:0", "language=fra",
               "-metadata:s:a:0", "language=fra", "-disposition:s:0", "0",
               "-movflags", "+faststart", film)
        donnees = sonder(film)
        codecs = [s["codec_name"] for s in donnees["streams"]]
        if codecs != ["h264","aac","mov_text"] or abs(float(donnees["format"]["duration"])-duree) > .35:
            raise ValueError(f"Film incohérent {nom} {codecs}")
        print(nom, "durée", duree, "cartes", [round(t,2) for t in separations], flush=True)


if __name__ == "__main__":
    medias = json.loads(Path(sys.argv[1]).read_text())
    paragraphes = json.loads(Path("scripts/studio/paragraphes.json").read_text())
    SORTIE.mkdir(parents=True, exist_ok=True)
    modele = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
    for numero, url in sorted(medias.items(), key=lambda item: int(item[0])):
        print("Montage", numero, flush=True)
        monter(numero, paragraphes[int(numero)-1], url, modele)
