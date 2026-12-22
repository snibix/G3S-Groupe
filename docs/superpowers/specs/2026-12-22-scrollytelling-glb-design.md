# Scrollytelling 3D avec modèles GLB — page Expertises

Remplace la spec du 2026-12-21 (scène procédurale). Validé sur le principe le 2026-12-22 (option B : vue infrarouge « à travers la caméra »).

## Intention
Les modèles GLB de l'utilisateur remplacent la maquette procédurale. La séquence garde l'ordre des 4 métiers, mais la caméra de surveillance devient une **démo produit façon Apple** : décomposition en pièces, démonstration de la vision nocturne infrarouge, puis plan-séquence vers les autres métiers. But : vendre la technologie (chapitre 1) et faire comprendre les 4 métiers en un scroll.

## Objectifs
Déroulé au scroll (progression 0 → 1, bornes indicatives réglées dans `timeline.ts`) :

| Temps | Progression | Ce qu'on voit |
|---|---|---|
| 1. Hero caméra | 0 → 0,08 | Caméra seule en gros plan, éclairage studio, rotation lente ; le reste du monde est noyé dans le noir. Texte chapitre 01. |
| 2. Décomposition | 0,08 → 0,22 | Les pièces s'écartent le long de l'axe optique (vue éclatée) ; étiquettes reliées aux pièces clés. |
| 3. Remontage + nuit | 0,22 → 0,32 | Les pièces se remettent en place, la lumière baisse, les LEDs IR s'allument en rouge. |
| 4. Vue infrarouge | 0,32 → 0,44 | Zoom dans l'objectif puis bascule dans l'image de la caméra : noir et blanc granuleux, vignettage, incrustation `CAM 01 · IR · REC ●` + horodatage ; l'agent posté à l'entrée est encadré « Personne détectée ». |
| 5. Recul | 0,44 → 0,50 | Retour en vue normale (crépuscule), la caméra recule : on découvre qu'elle est fixée au bâtiment. |
| 6. Sécurité privée | 0,50 → 0,64 | Bâtiment + agent de sécurité à l'entrée. Chapitre 02. |
| 7. Protection rapprochée | 0,64 → 0,80 | La berline noire arrive (roues animées selon le déplacement), client en costume + agent de protection rapprochée. Chapitre 03. |
| 8. Academy | 0,80 → 1 | Le toit se soulève (animation « Ouverture » pilotée par le scroll), vue plongeante sur la salle de cours : prof + élèves. Chapitre 04. |

- Texte des chapitres : celui d'aujourd'hui (`chapters.ts`), avec une plage de progression propre à chaque chapitre (le chapitre 01 occupe ~50 % du scroll).
- Étiquettes de la vue éclatée, uniquement à partir d'arguments déjà présents sur le site : « Optique 4K », « Vision nocturne infrarouge », « Analyse IA embarquée ». Pas de chiffre inventé (portée IR, résolution capteur…).
- Personnages animés en boucle (animation « Attente » des GLB).

## Non-objectifs
- Pas de pôle Solutions Numériques dans la séquence (inchangé).
- Pas de son, pas d'interaction autre que le scroll et la navigation par chapitre (rail existant).
- Pas de modification des modèles dans Blender.

## Anti-objectifs (échec même si ça « marche »)
- Page Expertises lente à afficher parce que 16 Mo de modèles bloquent le chargement.
- Scroll saccadé sur un téléphone milieu de gamme.
- Écran vide ou figé si un modèle ne charge pas.
- Effet « cheap » : pièces qui se traversent pendant la décomposition, personnages qui flottent au-dessus du sol, styles qui jurent.

## Contraintes
- Next.js 16, TS strict sans `any`, ESLint zéro warning, fichiers < 300 lignes, commentaires en français.
- Stack existante uniquement : `three` 0.186 (`GLTFLoader`, `MeshoptDecoder` fournis dans `three/examples/jsm`), `gsap` + ScrollTrigger. Aucune dépendance ajoutée au `package.json`.
- Accessibilité : `prefers-reduced-motion` ou WebGL indisponible → version statique existante (`StaticChapters`). Canvas, étiquettes 3D et HUD infrarouge `aria-hidden` ; leur information est reprise dans le texte du chapitre 01.
- Nettoyage complet au démontage (géométries, matériaux, textures, mixers, render targets).

### Faits établis sur les modèles (`public/models/`)
| Fichier | Taille | Contenu utile |
|---|---|---|
| `security-camera.glb` | 0,9 Mo | 12 pièces nommées (`platine`, `anneau`, `corps`, `sphere`, `facade`, `led_supports`, `led_ir`, `vitre`, `fut`, `bague`, `bague_interne`, `lentille`), matériau émissif `led_ir`. Taille brute 2 m → à réduire (~0,25 m). Objectif orienté +Z, vers le bas. |
| `batiment.glb` | 2,1 Mo | 19,5 × 7,8 × 16 m, façade avant en +Z. Nœuds `rez_de_chaussee`, `etage`, `salle_de_cours` (étage, y ≈ 3,5), `toit`, vitrages. Animation « Ouverture » = translation du toit. |
| `voiture-noire.glb` | 1,5 Mo | 5,1 m, origine au sol, 4 roues séparées, animation « Rouler » (rotation des roues). |
| `agent-securite.glb`, `agent-protection-rapprochee.glb`, `client-costume.glb`, `prof.glb` | 1,4 à 2,1 Mo | Personnages Mixamo de 2 m (60 à 92 k triangles), animation « Attente » 8 s. Origine au milieu du corps → à recaler au sol au chargement (Box3). |
| `eleves.glb` | 4,6 Mo | 6 élèves déjà placés les uns par rapport aux autres (198 k triangles). |

Total ≈ 16 Mo, ≈ 700 k triangles, textures WebP, quantification déjà appliquée (glTF-Transform), sans compression meshopt.

## Approches considérées
1. **Scène unique three.js + modèles GLB, vue IR par second rendu (choisie).** Une seule scène ; la vue infrarouge est un rendu depuis la caméra de surveillance vers une texture, retraité par un petit shader (monochrome, grain, vignettage) affiché en plein écran. Continuité totale, zéro dépendance.
2. EffectComposer + passes de post-traitement de three (`examples/jsm/postprocessing`) : même résultat, plus de code générique chargé et plus coûteux sur mobile. Écartée : un seul effet, un shader dédié suffit.
3. Vidéo pré-rendue de la vue IR : rendu parfait mais fichier vidéo lourd, ne suit pas le scroll image par image, à refaire à chaque changement de scène. Écartée.

## Décisions de conception (calls de Claude, approuvés avec la séquence)
- **Chargement progressif** : rien n'est téléchargé avant que la section approche de l'écran (IntersectionObserver, marge ~1 écran). Ordre : caméra d'abord (le hero s'affiche dès qu'elle est prête, indicateur de chargement discret avant), puis bâtiment + agent de sécurité, puis voiture + client + agent APR, puis prof + élèves. Un modèle pas encore chargé apparaît en fondu quand il arrive ; la séquence n'attend pas.
- **Erreur de chargement** : si la caméra ou le bâtiment échoue → bascule en version statique. Si un personnage ou la voiture échoue → la scène continue sans lui.
- **Placement** : la caméra est fixée en hauteur (~3 m) sur l'angle avant du bâtiment, orientée vers l'entrée où se tient l'agent. Le hero l'isole par l'éclairage (spot studio, monde dans le noir), pas par une scène séparée : le recul du temps 5 est donc un vrai plan-séquence.
- **Décomposition** : chaque pièce a un vecteur d'écartement le long de l'axe optique (plus la pièce est « devant », plus elle avance), interpolé par la progression avec easing ; légère rotation de la caméra entière pour montrer le volume.
- **Étiquettes** : composant HTML superposé ; positions calculées en projetant 3 points d'ancrage 3D à chaque image et appliquées directement au DOM (pas de re-render React par image).
- **Nuit / infrarouge** : une valeur `night` (0 → 1) pilote l'intensité des lumières, la couleur du fond et du brouillard ; les LEDs `led_ir` montent en émissif. En vue IR, un projecteur invisible part de la caméra (l'illuminateur IR) pour que l'agent ressorte du noir ; le shader convertit en luminance, ajoute grain animé, vignettage et légère surexposition au centre. HUD `CAM 01 · IR · REC` + horodatage + cadre de détection en HTML.
- **Animations** : `AnimationMixer` par personnage (boucle « Attente », temps réel) ; voiture et toit pilotés par la progression (`mixer.setTime`), donc réversibles au scroll arrière.
- **Longueur du scroll** : de 3,5 à ~6 hauteurs d'écran.
- **Mobile** (< 768 px, décision de l'utilisateur : pas d'animation 3D sur mobile) : aucune scène WebGL, aucun modèle téléchargé ; la version statique existante (`StaticChapters`) est affichée, comme pour `prefers-reduced-motion`. Tablettes et ordinateurs (≥ 768 px) ont la séquence 3D. Le basculement suit la largeur de fenêtre (`matchMedia`), y compris au redimensionnement.
- **Code** : la logique de progression (bornes des temps, courbes d'easing, opacité des chapitres par plage) reste en fonctions pures dans `timeline.ts` / `progress.ts`. Les anciens constructeurs procéduraux (`ajaxCamera`, `building`, `figures`, `vehicle`, `academyRoom`, `materials`) sont supprimés une fois remplacés.

## Décisions de l'utilisateur (2026-12-22)
1. **Allègement des modèles — accepté** : passer les GLB dans glTF-Transform (outil en ligne de commande lancé ponctuellement via `npx`, non ajouté au projet) pour simplifier les personnages (~-60 % de triangles, invisibles à cette distance) et compresser en meshopt (décodeur déjà fourni par three). Gain attendu : ~16 Mo → ~5 Mo. Les originaux sont conservés hors de `public/` (`assets-src/models/`).
2. **Suppression des anciens fichiers** de scène procédurale listés ci-dessus — acceptée.
3. **Pas d'animation 3D sur mobile** : version statique (voir « Mobile »).

## Laissé au développeur
- Valeurs exactes de cadrage (positions caméra, FOV), d'éclairage et d'écartement des pièces : à régler à l'œil sur le serveur de dev, desktop et mobile.
- Libellé exact de l'horodatage du HUD (heure fixe type `02:14:37` qui défile).
