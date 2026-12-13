# Neuf Regards

Un atelier de dix minutes pour découvrir l’ennéagramme en famille. L’atlas réunit les neuf portraits, les ailes et flèches, neuf radars préremplis qui illustrent les qualités et les fragilités de chaque type, 27 scènes en couple, en famille et en équipe et des méditations autour d’At-Tawbah 9,112.

Chaque fiche comprend un conseil relationnel inspiré du *Collier de la colombe* d’Ibn Hazm, avec une situation, une parole à essayer et un lien de lecture. La rubrique Spiritualité s’appuie aussi sur *Al-Wābil al-Ṣayyib* d’Ibn al-Qayyim pour proposer un exercice de la vie quotidienne à chaque type.

[Ouvrir Neuf Regards](https://neuf-regards-en-famille.netlify.app/) · [Voir les radars](https://neuf-regards-en-famille.netlify.app/#radars) · [Commencer l’atelier](https://neuf-regards-en-famille.netlify.app/#atelier)

## Lancer le site

Depuis la racine du dépôt, exécuter `python3 -m http.server 8000 --directory dist`, puis ouvrir `http://localhost:8000`. Sur Netlify, publier le dossier `dist`. Le projet fonctionne sans étape de compilation.

## Partager un parcours

Le test conserve ses réponses dans l’onglet du visiteur. Une sélection personnalisée de liens YouTube, Vimeo, MP4 ou WebM se prépare depuis la page Vidéos. La copie autonome `dist/Neuf-Regards.html` comprend l’atelier, le test, les portraits, les illustrations et le texte de chacun des neuf films. Les textes et les affiches restent accessibles hors connexion. La lecture des films nécessite une connexion.

## Parcours personnel

Chaque portrait propose des pistes d’amélioration à essayer en famille. Elles se consultent également dans la copie autonome. Pour créer son profil gratuit, choisir ses pistes et les retrouver à sa prochaine visite, le lecteur ouvre [Mon parcours sur le site](https://neuf-regards-en-famille.netlify.app/#parcours). Le téléchargement partagé contient les exemples pédagogiques et, le cas échéant, les liens vidéo ajoutés par la personne qui le partage. Les données de compte et les choix personnels de progression restent sur le site.

Un code personnel permet au lecteur de retrouver ses pistes sur un autre appareil. Le module `dist/account.js` dialogue avec les fonctions `nr_create_profile`, `nr_get_profile` et `nr_save_profile` définies par la migration des profils dans `supabase/migrations`. La base conserve l’empreinte du code.

## Catalogue vidéo commun

La page Vidéos et les fiches proposent neuf films illustrés d’une minute sur les qualités, les fragilités, une scène familiale et une pratique spirituelle. Les neuf films comprennent une narration masculine française de synthèse (Piper, voix Tom) et des sous-titres français activables dans le lecteur. Chaque film se trouve dans `dist/assets/videos`, avec son affiche et son fichier de sous-titres WebVTT. La table Supabase `public.nr_videos` associe un `type_id` entre 1 et 9 à un `video_url` HTTPS. L’administrateur peut modifier les liens dans le Table Editor. Les visiteurs peuvent lire le catalogue et préparer leur propre sélection sur leur appareil.

La configuration `dist/catalog-config.json` accepte les champs `url` et `publishableKey`. Utiliser uniquement une clé publiable. Un objet vide permet d’utiliser le parcours avec ses vidéos personnalisées.

## Mettre à jour la version autonome

Après avoir modifié le parcours, exécuter `python3 scripts/export_portable.py` avant la publication pour régénérer le fichier téléchargeable.
