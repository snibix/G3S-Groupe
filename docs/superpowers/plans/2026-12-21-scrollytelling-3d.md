# Scrollytelling 3D « à la Apple » — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer `Security3DScrollytelling.tsx` (1 300 lignes, 5 pôles) par un plan-séquence 3D continu en 4 chapitres, style maquette d'architecte, texte lié au scroll.

**Architecture:** Un dossier `src/components/scrollytelling/` : données des chapitres (pures), constructeurs de scène three.js (un fichier par élément), chemin caméra en splines `CatmullRomCurve3` échantillonnées par la progression ScrollTrigger (0→1), overlay React dont l'opacité de chaque chapitre est calculée depuis cette même progression. La progression circule par une ref + un `useState` throttlé (pas de re-render à chaque frame pour la 3D).

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, three 0.186, gsap 3 + ScrollTrigger, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-21-scrollytelling-3d-design.md`

## Global Constraints

- Aucune nouvelle dépendance (pas de GLB, pas de lib de test, pas de @react-three).
- TS strict, aucun `any`, `npx tsc --noEmit` = 0 erreur, `npm run lint` = 0 warning, `npm run build` OK.
- Chaque fichier < 300 lignes. Code/noms en anglais, commentaires en français.
- Pôle « Solutions Numériques » absent de la séquence 3D (reste ailleurs sur la page).
- Couleurs : tokens du thème (`navy`, `sky`, `mist`, `font-display`) ; accents par chapitre : `#38bdf8`, `#60a5fa`, `#cbd5e1`, `#fbbf24`.
- Matériaux « maquette » : blanc cassé `0xe8ecf1` (roughness ~0.85, metalness 0), gris `0x9aa5b4`, sol `0x1a2235` ; ombres `PCFSoftShadowMap` ; `scene.fog = new THREE.Fog(0x0b1222, 8, 28)`.
- Canvas `aria-hidden="true"` ; tout le texte est du DOM réel.
- Pas de commit sans accord explicite de l'utilisateur (CLAUDE.md) : les étapes « Commit » sont remplacées par « arrêt pour revue ».
- Avant de coder, lire `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`.

## Review Focus

1. **`prefers-reduced-motion: reduce`** → pas de pin ni de scrub : chapitres empilés, scène figée sur le plan du chapitre 1 (Task 5).
2. **Navigation aller/retour vers la page** (démontage/remontage) → aucun warning WebGL « too many contexts », aucune ScrollTrigger orpheline (Task 4, vérif mémoire).
3. **Redimensionnement / rotation mobile** pendant le pin → canvas et ScrollTrigger recalculés, pas de saut (Task 4).
4. **Scroll très rapide / clic sur une ancre plus bas** → la caméra arrive à la bonne position (échantillonnage direct de la courbe, pas d'interpolation cumulative) (Task 3).
5. **WebGL indisponible** → `WebGLRenderer` lève une erreur : l'overlay texte reste affiché sur fond dégradé (Task 4).

Pas de runner de tests dans le projet : la vérification se fait par `tsc`/`lint`/`build` et contrôle visuel dans le navigateur (`npm run dev`, `/expertises`) à chaque tâche. Les fonctions pures (Task 1, 3) sont écrites pour être testables si un runner est ajouté plus tard.

---

### Task 1: Données des chapitres et maths de progression

**Files:**
- Create: `src/components/scrollytelling/chapters.ts`
- Create: `src/components/scrollytelling/progress.ts`

**Interfaces:**
- Produces:
  - `type ChapterId = 'electronique' | 'privee' | 'cpo' | 'formation'`
  - `interface Chapter { id: ChapterId; number: string; eyebrow: string; headline: string; body: string; accent: string; badge?: string; href: string }`
  - `const CHAPTERS: readonly Chapter[]` (4 entrées, dans l'ordre ci-dessus)
  - `chapterOpacity(progress: number, index: number, count: number): number` — fondu entrant sur les 15 % de début du segment, plein, fondu sortant sur les 15 % de fin ; le premier chapitre est plein à `progress=0`, le dernier reste plein à `progress=1`.
  - `chapterOffsetY(progress: number, index: number, count: number): number` — translation en px (de +40 à −40 sur le segment).
  - `activeChapterIndex(progress: number, count: number): number` — clampé à `[0, count-1]`.

- [ ] **Step 1:** Écrire `CHAPTERS` avec ces textes (ajustables par l'utilisateur) :
  - 01 électronique — eyebrow « Sécurité Électronique », headline « Rien ne lui échappe. », body « Caméras Ajax 4K, analyse IA et télésurveillance 24/7. », href `#electronique`
  - 02 privée — « Sécurité Privée », « Une présence qui dissuade. », « Agents qualifiés, contrôle d'accès et rondes de prévention. », `#privee`
  - 03 cpo — « Protection Rapprochée », « Au plus près de l'essentiel. », « Escorte VIP et bodyguards formés aux standards internationaux. », badge « Prochainement », `#cpo`
  - 04 formation — « G3S Academy », « Former ceux qui protègent. », « CQP APS, MAC, SST : formations certifiantes CNAPS. », badge « Prochainement », `#formation`
- [ ] **Step 2:** Implémenter les 3 fonctions de `progress.ts`. Contrôles attendus (à vérifier à la main dans un scratch ou en commentaire d'exemple) : `chapterOpacity(0,0,4)=1`, `chapterOpacity(0,1,4)=0`, `chapterOpacity(0.375,1,4)=1`, `chapterOpacity(1,3,4)=1`, `activeChapterIndex(1,4)=3`.
- [ ] **Step 3:** `npx tsc --noEmit` → 0 erreur.

### Task 2: Constructeurs de scène « maquette »

**Files:**
- Create: `src/components/scrollytelling/scene/materials.ts`
- Create: `src/components/scrollytelling/scene/environment.ts` (sol, fog, lumières, lampadaires)
- Create: `src/components/scrollytelling/scene/building.ts` (bâtiment, entrée, auvent, baie vitrée étage)
- Create: `src/components/scrollytelling/scene/ajaxCamera.ts` (caméra Ajax sur mât + cône de scan)
- Create: `src/components/scrollytelling/scene/figures.ts` (silhouettes : `'guard' | 'cpo' | 'vip' | 'trainer' | 'student'`)
- Create: `src/components/scrollytelling/scene/vehicle.ts` (berline)
- Create: `src/components/scrollytelling/scene/academyRoom.ts` (salle de cours à l'étage)
- Create: `src/components/scrollytelling/scene/createScene.ts`

**Interfaces:**
- Produces:
  - `createMaterials(): SceneMaterials` (objet nommé de `MeshStandardMaterial`/`MeshBasicMaterial`) et `disposeMaterials(m: SceneMaterials): void`
  - Chaque constructeur : `build<X>(mats: SceneMaterials): THREE.Group`
  - `createScene(opts: { isMobile: boolean }): BuiltScene` avec
    `interface BuiltScene { scene: THREE.Scene; anchors: SceneAnchors; animate(time: number, progress: number): void; dispose(): void }`
    `interface SceneAnchors { ajaxLens: THREE.Vector3; entrance: THREE.Vector3; vipGroup: THREE.Vector3; academyBoard: THREE.Vector3; facadeGlass: THREE.Mesh; vehicle: THREE.Group; academyLight: THREE.PointLight }`
- Positions monde fixes (sans groupe mis à l'échelle — fini le `worldGroup` décalé) : bâtiment centré en `(0,0,0)`, 6×2 étages ; caméra Ajax en `(-3.6, 3.2, 3.2)` ; entrée `(0, 0, 2.2)` avec l'agent devant ; zone VIP `(3.8, 0, 4.5)` ; salle Academy à l'étage `(0, 2.2, 0)`, tableau au mur du fond.

- [ ] **Step 1:** `materials.ts` : palette maquette (Global Constraints) + 4 matériaux d'accent émissifs ; aucun matériau créé dans une boucle.
- [ ] **Step 2:** Constructeurs. Les silhouettes sont des capsules (`CapsuleGeometry`) + sphère, sans visage ni détails « Lego » ; tous les meshes `castShadow`/`receiveShadow` (sauf si `isMobile` : pas d'ombres). Géométries partagées entre instances.
- [ ] **Step 3:** `createScene` : assemble, `animate(time, progress)` gère : rotation de la caméra Ajax, pulsation du cône, berline qui avance de `x+6` à sa place quand `progress` ∈ [0.45, 0.62] (`smoothstep`), opacité de la baie vitrée → 0 et `academyLight.intensity` 0→4 quand `progress` ∈ [0.7, 0.85]. `dispose()` parcourt la scène et libère géométries + matériaux.
- [ ] **Step 4:** `npx tsc --noEmit` et `npm run lint` → 0.

### Task 3: Chemin caméra continu

**Files:**
- Create: `src/components/scrollytelling/cameraPath.ts`

**Interfaces:**
- Consumes: `SceneAnchors` (Task 2)
- Produces: `createCameraPath(anchors: SceneAnchors, isMobile: boolean): { sample(progress: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): void }`

- [ ] **Step 1:** Deux `CatmullRomCurve3` (position, cible), `centripetal`, avec ces points-clés (le recul mobile multiplie la distance par 1.35) :
  - p=0 : pos `(-3.0, 3.25, 4.1)` → cible `ajaxLens` (plein cadre sur la caméra)
  - p≈0.2 : passage derrière la caméra, pos `(-4.2, 3.6, 2.6)` → cible `entrance` (on « voit ce qu'elle filme »)
  - p≈0.33 : pos `(-1.5, 1.6, 8.5)` → cible `entrance` (bâtiment + agent)
  - p≈0.58 : pos `(5.5, 0.6, 7.5)` (contre-plongée) → cible `vipGroup` + `(0,1,0)`
  - p≈0.8 : pos `(0, 3.0, 5.0)` face à la baie → cible `academyBoard`
  - p=1 : pos `(0, 3.0, 1.2)` dans la salle → cible `academyBoard`
- [ ] **Step 2:** `sample` mappe `progress` vers le paramètre de courbe avec `easeInOutCubic` par segment (indices ci-dessus) pour marquer de légers « temps d'arrêt » sur chaque chapitre ; échantillonnage direct (Review Focus 4).
- [ ] **Step 3:** `npx tsc --noEmit` → 0.

### Task 4: Moteur de rendu + ScrollTrigger

**Files:**
- Create: `src/components/scrollytelling/useScrollScene.ts`

**Interfaces:**
- Consumes: `createScene`, `createCameraPath`, `activeChapterIndex`
- Produces: `useScrollScene(refs: { section: RefObject<HTMLElement | null>; pin: RefObject<HTMLDivElement | null>; canvasHost: RefObject<HTMLDivElement | null> }, enabled: boolean): { progress: number; webglFailed: boolean }`

- [ ] **Step 1:** Dans un `useEffect` (si `enabled`) : `WebGLRenderer` dans un `try/catch` (échec → `webglFailed=true`, Review Focus 5) ; `toneMapping = ACESFilmic`, exposure ~1.1, `shadowMap.enabled = !isMobile`, `setPixelRatio(Math.min(dpr, isMobile ? 1.5 : 2))`.
- [ ] **Step 2:** `ScrollTrigger.create({ trigger: section, pin, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate })` ; `onUpdate` écrit la progression dans une ref ; un tween lissé (`progressSmoothed += (target - smoothed) * 0.08` dans la boucle rAF) pilote caméra et `animate`. `setProgress` React mis à jour seulement si la valeur change de > 0.002.
- [ ] **Step 3:** Boucle rAF suspendue quand la section sort de l'écran (`IntersectionObserver`).
- [ ] **Step 4:** Resize via `ResizeObserver` sur `pin` (aspect, taille, `ScrollTrigger.refresh()`) — Review Focus 3.
- [ ] **Step 5:** Nettoyage : `cancelAnimationFrame`, observers déconnectés, `trigger.kill()`, `built.dispose()`, `renderer.dispose()` + `renderer.forceContextLoss()`, canvas retiré — Review Focus 2.
- [ ] **Step 6:** `tsc` + `lint` → 0.

### Task 5: Overlay texte, composant racine, branchement page

**Files:**
- Create: `src/components/scrollytelling/ChapterOverlay.tsx`
- Create: `src/components/scrollytelling/ProgressRail.tsx`
- Create: `src/components/scrollytelling/SecurityScrollytelling.tsx` (`'use client'`, export default)
- Modify: `src/app/expertises/page.tsx` (import du nouveau composant)
- Delete: `src/components/Security3DScrollytelling.tsx` (demander confirmation à l'utilisateur avant suppression)

**Interfaces:**
- Consumes: `CHAPTERS`, `chapterOpacity`, `chapterOffsetY`, `activeChapterIndex`, `useScrollScene`
- Produces: `ChapterOverlay({ progress }: { progress: number })`, `ProgressRail({ progress, onSelect }: { progress: number; onSelect: (index: number) => void })`

- [ ] **Step 1:** `ChapterOverlay` : chapitres superposés en bas à gauche, eyebrow (couleur d'accent, mono, uppercase), headline `font-display` très grand (`text-5xl md:text-7xl lg:text-8xl`), body court `text-mist/80`, lien « Découvrir » vers `href` ; `style={{ opacity, transform: translateY }}` ; le chapitre inactif a `aria-hidden` et `pointer-events-none`. Dégradé `navy` en bas pour la lisibilité. Sur le dernier chapitre, CTA « Nous contacter » vers `/contact` (vérifier que la route existe, sinon `#contact`).
- [ ] **Step 2:** `ProgressRail` : 4 segments fins verticaux à droite (horizontaux sur mobile), remplis selon la progression, boutons accessibles (`aria-label="Aller au chapitre 02 : Sécurité Privée"`) qui scrollent vers `sectionTop + (i / (count-1)) * scrollable` comme l'ancien `scrollToStep`.
- [ ] **Step 3:** `SecurityScrollytelling` : section `h-[450vh]` (`h-auto` en reduced-motion), pin `h-screen`, host canvas `absolute inset-0` `aria-hidden`. `useMediaQuery`-like via `matchMedia('(prefers-reduced-motion: reduce)')` → si vrai : `enabled=false`, chapitres empilés en `flex-col` à opacité 1, scène non montée (Review Focus 1). Fond dégradé `navy` toujours présent (fallback WebGL).
- [ ] **Step 4:** Brancher dans `page.tsx` ; supprimer l'ancien composant après accord.
- [ ] **Step 5:** `npx tsc --noEmit`, `npm run lint`, `npm run build` → tous OK.
- [ ] **Step 6:** Vérification visuelle `npm run dev` → `/expertises` : desktop 1440px et mobile 390px, scroll lent et rapide, aller-retour vers une autre page puis retour (console sans warning WebGL), reduced-motion émulé dans DevTools.
- [ ] **Step 7:** Arrêt pour revue utilisateur (pas de commit sans accord).
