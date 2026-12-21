# Scrollytelling 3D « à la Apple » — page Expertises

## Intention
Remplacer la section 3D actuelle (`src/components/Security3DScrollytelling.tsx`), jugée « pas terrible », par un plan-séquence continu piloté par le scroll, façon pages produit Apple. Objectif : qu'un visiteur comprenne en ~20 s de scroll les 4 métiers du groupe G3S.

## Objectifs
- Un seul mouvement de caméra continu, 4 chapitres :
  1. **Sécurité Électronique** : gros plan plein cadre sur la caméra Ajax qui pivote ; titre géant. Au scroll, on recule / on bascule dans le champ de la caméra.
  2. **Sécurité Privée** : dézoom, révélation du bâtiment de nuit gardé par un agent posté à l'entrée.
  3. **Protection Rapprochée** : une berline arrive, formation de bodyguards autour du VIP, plan en contre-plongée.
  4. **G3S Academy** : la caméra traverse la baie vitrée et entre dans la salle de cours (lumière chaude) ; fin sur un CTA.
- Texte court, grande typographie, opacité/position **liées à la progression du scroll** (pas de bascule discrète).
- Barre de progression fine à la place de la grosse carte vitrée.
- Mobile : même séquence, scène allégée (moins de détails, pixel ratio réduit, pas d'ombres si besoin).

## Non-objectifs
- Pôle **Solutions Numériques** retiré de la séquence 3D (salle serveurs supprimée). Il reste présent ailleurs sur la page (hero, section `#numerique`).
- Pas de modèles 3D externes (.glb), pas de rendu Blender, pas de nouvelle dépendance.

## Anti-objectifs (échec même si ça « marche »)
- Effet jouet / Lego, éclairage plat.
- Texte qui masque la scène.
- Saccades, scroll qui « saute », fuite mémoire WebGL au changement de page.

## Contraintes
- Next.js 16 (lire `node_modules/next/dist/docs/` avant de coder), TS strict sans `any`, lint zéro warning, fichiers < 300 lignes.
- Stack déjà présente : `three` 0.186, `gsap` + ScrollTrigger.
- Accessibilité : `prefers-reduced-motion` → version statique (chapitres empilés, sans scrub) ; texte lisible par lecteurs d'écran (le canvas est décoratif, `aria-hidden`).
- Tokens de couleur du thème (`navy`, `sky`, `mist`, `font-display`).

## Approches considérées
1. **Maquette d'architecte temps réel (three.js)** — rendu monochrome blanc/gris, ombres douces, brouillard, une couleur d'accent par pôle ; silhouettes simples assumées comme style. Aucune dépendance ni asset. **Choisie.**
2. Modèles GLB libres de droits — plus réaliste mais style hétérogène, poids plus lourd.
3. Séquence d'images pré-rendues (méthode Apple) — qualité cinéma mais nécessite Blender et re-rendu à chaque changement.

## Décisions de conception (proposées par Claude, validées sur le principe)
- Découpage en modules : données des chapitres, construction de scène (environnement, bâtiment, caméra Ajax, personnages, véhicule, salle Academy), chemin caméra, overlay texte, composant racine.
- Caméra guidée par une courbe (spline) échantillonnée selon la progression du scroll, pour un mouvement continu.
- Rendu uniquement quand la section est visible (IntersectionObserver) ; nettoyage complet (geometries, materials, renderer) au démontage.

## Laissé au constructeur
- Cadrages exacts, timings, textes définitifs des titres (à proposer, ajustables).
- Niveau de détail mobile.
