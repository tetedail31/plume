# Plume — 5 minutes d'orthographe par jour

Application web installable (PWA) d'entraînement à l'orthographe, à la grammaire et au vocabulaire français.
Implémentation **originale** : nom, textes, règles, exercices, design et code ont été écrits pour ce projet.
Aucune ressource (texte, visuel, mascotte, marque) n'est reprise de l'application existante qui a servi de référence.

## Ce que ça fait

- **Séance du jour** : 10 questions (≈ 5 min), mélange de QCM à trous, phrases à fautes à cliquer et dictées lues à voix haute, avec correction immédiate et fiche de règle.
- **Révision espacée** : chaque règle a une boîte (0 à 5). Une bonne réponse la fait monter et repousse sa prochaine échéance (1, 3, 7, 14, 30 jours). Une erreur la remet à zéro et la fait revenir le jour même. Les révisions dues passent en priorité dans la séance.
- **30 règles** classées en 6 domaines (Accords, Conjugaison, Homophones, Orthographe, Lexique, Syntaxe), chacune avec « le test » (le truc pour trancher), l'explication, des exemples et le piège fréquent.
- **117 questions** : 88 QCM, 17 « clique sur le mot erroné », 12 dictées. Les choix sont mélangés à chaque affichage.
- **Dictée** : lecture par la voix du navigateur (`speechSynthesis`, fr-FR, voix lente réglable). Si le navigateur ne lit pas, la phrase s'affiche 5 secondes puis se masque. Correction mot à mot avec alignement (remplacements, mots en trop, mots manquants).
- **Défi entre amis** : un code de 6 caractères (base 36) fixe un tirage de 8 questions. Le lien `?defi=CODE` suffit : même code = mêmes questions, sans serveur ni compte.
- **Série, XP, niveau, statistiques** par domaine, historique de la semaine, export/import JSON.
- **PWA** : manifest + service worker + icônes ; une fois ajoutée à l'écran d'accueil, elle fonctionne hors ligne.

## Sources (rétro-ingénierie)

- Reel Instagram `francais.sans.fautes` du 04/12/2026 (shortcode `Dgh1AwnADQK`) : écrans montrés = quiz à trous, conjugaison, « Choisis le bon », série de jours, ligues, « Partie rapide », règle du jour.
- Pages publiques de l'app observée : `francaissansfautes.fr/a-propos` (chiffres au 13/11/2026 : 334 règles, +2 100 phrases, 34 dictées, 4,7/5 sur ~5 900 avis App Store, éditeur Lorelingo, fondateur Quentin Ober, sortie juin 2024) et les fiches App Store / Play Store.
- L'algèbre de la révision espacée (boîtes et intervalles) est une implémentation propre de type Leitner, pas une copie d'un mécanisme interne observé.

## Limites connues

- La dictée dépend de la synthèse vocale de l'appareil : pas de voix française installée = pas de lecture audio.
- Le « défi » est un tirage partagé par lien : il n'y a ni parties en direct, ni classement, ni ligue multi-joueurs.
- Tout est local (localStorage) : pas de synchronisation entre appareils ; l'export JSON est le seul transfert.
- Les statistiques restent sur le navigateur : vider les données du site efface la progression.
- Le contenu (règles, phrases) est fourni avec l'app ; il n'y a pas de génération par IA.

## Lancer en local

```sh
cd plume
python3 -m http.server 8765 --bind 127.0.0.1
# puis http://127.0.0.1:8765/
```

Fichier autonome : `plume-offline.html` (CSS et JS intégrés, ouvrable par double-clic).
Le régénérer après modification : `python3 build_offline.py`.

## Vérification

```sh
node tests/core.test.mjs          # 10 tests : données, mélange, diff, planning, défi, stats
python3 tests/test_ui.py          # parcours réel dans Chromium mobile 390×844
```

Mesuré : aucune erreur console, pas de débordement horizontal en 390 px, persistance vérifiée après rechargement, défi déterministe vérifié dans deux contextes distincts.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | coquille HTML, navigation, modale |
| `style.css` | thème « papier et encre » |
| `data.js` | règles et questions (contenu éditorial) |
| `core.js` | logique pure : révision espacée, séance, diff de dictée, défi, stats |
| `app.js` | rendu, événements, stockage local, voix |
| `sw.js`, `manifest.webmanifest`, `icons/` | installation PWA |
| `tests/` | tests unitaires Node et parcours Playwright |
| `build_offline.py` | génère `plume-offline.html` |
