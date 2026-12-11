# Log de navigation IFR — application hors ligne (iPad)

Reprise complète du fichier Excel « Log de navigation IFR » :
- **Log 1 / Log 2 / Log 3** : feuilles Étape 1, 2 et 3 (log, dégagement, carburant, journal), log vierge. Chaque étape part de l'arrivée de la précédente et reprend le pétrole restant (+ complément d'avitaillement).
- **Vent** : le **Tc** et le **carburant** du log utilisent le temps corrigé du vent réel (vent de face ou arrière). Même chose dans le classeur (perfos Fennec, cartons) et pour le cap (dérive).
- **Journal de navigation** (côté droit du log) : remplissable sur l'iPad. Heures R/L et D/L, Rm, Vp, Dist, HEA, Cm, Vs, Écart TR0/mini, HRS avec le clavier chiffres ; case « Pt » et Notes avec le clavier lettres. Les cases « freq / coord » (log et dégagement) s'ouvrent aussi sur le clavier chiffres, pour taper 118.525 d'un trait (touche ABC pour les lettres si besoin). Enregistré avec le vol, vidé par « Effacer l'étape » et « Tout effacer ».
- **Cougar** : Perfos étape 1 / 2 / 3 calculées avec le moteur de l'appli **Grizzlys** (abaques du PMV 332M1 édition du 17/07/2025, carton escadrille), pour le départ, l'arrivée et le dégagement de chaque étape. Masse et carburant repris du log ; toucher une valeur ouvre l'abaque avec le cheminement. Les cartons IFR Cougar utilisent ces valeurs.
- **Fennec** : Perfo étape 1 / 2 / 3 (abaques). L'altitude terrain (départ, arrivée, dégagement) est reprise automatiquement des terrains du log (base de points) ; une altitude tapée à la main reste prioritaire tant que le terrain ne change pas dans le log.
- **Cartons** : Carton Perfo IFR 1 / 2 / 3. Étape en Cougar : carton « PERFORMANCES IFR COUGAR » (modèle escadrille) calculé avec le moteur Grizzlys (mono DES 10 ft, Vz à Vy N et N-1 avec pente, V1 / DAA, VSD, altitude de rétablissement N-1 : +50 ft/min exploitant après les pénalités des optionnels, soit 100 ft/min lus sur l'abaque avec les sponsons). Étape en Fennec : carton Excel d'origine. Sur les deux cartons : accessibilité et compatibilités sont des cases oui / non (un appui OUI, deux NON, trois vide) ; les cases grises et les minima imprimés (+1500m, +400ft, J/N, +200ft) ne sont pas modifiables, avec une zone pour écrire devant (minima de la procédure) ; ces réponses sont communes aux deux cartons.
- Un appareil par étape : si le log d'une étape est en Cougar, les perfos Fennec de cette étape ne calculent rien, et inversement.
- **Données** : vols, base de points, machines et masses, réglages. « Ajouter un point » : coordonnées en degrés et minutes décimales (N/S ou E/W, degrés, minutes avec 3 décimales, ex. N 43° 36,780' / W 001° 22,557').
  - **Vol** (bouton « Enregistrer le vol » en haut de chaque log, ou Données › Vols) : enregistre toujours le vol complet, logs 1, 2, 3 + cartons + perfos Fennec et Cougar. « Ouvrir » remet le vol complet. (L'enregistrement de trajets seuls a été retiré.)
  - Si un vol du même nom existe déjà, l'appli demande de confirmer l'enregistrement d'une nouvelle version (l'ancienne est remplacée).
- Bouton rouge « Tout effacer » en haut (visible depuis tous les onglets ; « Nouveau vol » fait la même chose) : vide les logs 1, 2, 3, les cartons et toutes les saisies des perfos Fennec et Cougar (masses, optionnels, températures, notes). Les vols enregistrés et les points sont conservés.

Les perfos, centrages et cartons sont calculés par un moteur qui exécute les formules d'origine du classeur
(fichier `classeur.json`, généré depuis l'Excel). Les feuilles lisent automatiquement le log.

## Mise en ligne (GitHub Pages)
1. Sur GitHub, créer un dépôt (ex. `log-ifr`) ou un dossier dans le dépôt des autres applis.
2. Déposer **tous les fichiers** de ce dossier, tous au même niveau (pas de sous-dossier) : `index.html`, `sw.js`, `manifest.json`, les 3 icônes et les fichiers `.json` (points, classeur, feuilles, trajets, types, wmm, points_info).
3. Settings → Pages → Branch `main` / root → Save.
4. Sur l'iPad : ouvrir l'adresse dans Safari → Partager → « Sur l'écran d'accueil ». Ouvrir une première fois avec du réseau ; ensuite tout fonctionne sans réseau.

## Démarrage hors ligne
L'appli démarre **toujours depuis la tablette**, sans attendre le réseau (avec ou sans réseau, même vitesse).
Quand il y a du réseau, elle vérifie en arrière-plan si un fichier a changé sur GitHub : seuls les fichiers modifiés
sont retéléchargés, et la nouvelle version est utilisée **au lancement suivant**.
Le bouton « Mettre à jour la base » (Données › Points) force le téléchargement immédiat de la base de points.

## Perfos Cougar (moteur Grizzlys)
Le moteur de calcul est **copié** de l'appli Grizzlys (dossier `Perfos-main`, version de cache `perfos-cougar-28`) : blocs de script marqués
« Moteur de performances Cougar repris tel quel » dans `index.html`, et images du dossier `abaques/` (à envoyer aussi sur GitHub).
Si Grizzlys évolue (nouvelle édition du PMV, correction d'une courbe), il faut recopier ces blocs et ces images dans le log.

## Mettre à jour les données pour toutes les tablettes
- Base de points : `points.json`.
- Types d'appareils : `types.json`.
- Abaques / formules (nouvelle version de l'Excel) : `classeur.json` et `feuilles.json` sont à régénérer depuis le nouveau fichier.
Les tablettes récupèrent les fichiers modifiés toutes seules (pris en compte au 2e lancement avec réseau).
Pour une nouvelle version de l'appli (`index.html`), changer aussi `CACHE = 'logifr-v…'` dans `sw.js` : la tablette retélécharge alors tout d'un coup.

## Données saisies
Log en cours, perfos, vols enregistrés, points ajoutés et machines restent dans la tablette ;
utiliser Exporter / Importer (onglet Données) pour les partager.

## Impression (iPad)
Bouton « Imprimer » en haut à droite. L'appli fabrique elle-même un **PDF** (une feuille par page A4, vectoriel,
fonctionne hors ligne) puis ouvre le **menu de partage** de l'iPad : choisir « Imprimer » (ou « Enregistrer dans Fichiers »,
AirDrop…). Le PDF a sa propre taille de page : aucun réglage d'échelle ni d'orientation à faire.
Fonctionne aussi depuis l'icône sur l'écran d'accueil. Sur ordinateur, le PDF s'ouvre dans un nouvel onglet.
