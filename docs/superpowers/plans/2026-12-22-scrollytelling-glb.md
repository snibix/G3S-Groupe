# Scrollytelling 3D avec modèles GLB — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer la scène procédurale du scrollytelling (page Expertises) par les modèles GLB de `public/models/`, avec une démo produit de la caméra (vue éclatée, vision infrarouge) puis le plan-séquence des 4 métiers ; version statique sur mobile.

**Architecture:** Toute la chorégraphie est une fonction pure de la progression du scroll (`timeline.ts`) : aucun état accumulé, le scroll arrière et les sauts de chapitre sont exacts. Une scène three.js unique (`createSceneController`) reçoit les modèles au fil d'un chargement par étapes (`loadStages`) ; la vue infrarouge est un second rendu depuis la caméra de surveillance vers une texture, retraité par un shader plein écran. Les surcouches HTML (étiquettes, HUD IR) sont positionnées impérativement à chaque image.

**Tech Stack:** Next.js 16 · React 19 · TypeScript strict · three 0.186 (`GLTFLoader`, `MeshoptDecoder` de `three/examples/jsm`) · gsap ScrollTrigger · tests `node:test` (Node 24, TypeScript natif).

**Spec:** `docs/superpowers/specs/2026-12-22-scrollytelling-glb-design.md`

## Global Constraints

- Aucune dépendance ajoutée au `package.json` (glTF-Transform est lancé une fois via `npx`, jamais installé).
- TypeScript strict, aucun `any`, aucun `enum`/`namespace` (syntaxe effaçable, requise par `node --test`) ; `npx tsc --noEmit` sans erreur.
- `npx eslint src/components/scrollytelling` : zéro erreur, zéro warning (le lint global a 36 problèmes préexistants hors périmètre).
- `npm run build` passe.
- Fichiers < 300 lignes ; noms en anglais, commentaires en français ; pas de `console.log`.
- Imports relatifs **avec l'extension `.ts`** dans tous les fichiers `.ts` de `src/components/scrollytelling/` chargés par les tests (Node ne résout pas les imports sans extension). Les `.tsx` gardent le style habituel.
- Mobile = largeur < 768 px → aucun WebGL, aucun `.glb` téléchargé, version statique.
- Textes des chapitres inchangés ; étiquettes de la vue éclatée exactement : « Optique 4K », « Vision nocturne infrarouge », « Analyse IA embarquée ». HUD : `CAM 01 · IR · REC`, cadre « Personne détectée ».
- **Pas de commit sans l'accord explicite de l'utilisateur** (CLAUDE.md) : chaque étape « Commit » = proposer le commit et attendre le oui. Travail sur une branche `feat/scrollytelling-glb`.
- Ne jamais lire ni modifier les fichiers `.env*`.

## Review Focus

1. **Saut de chapitre ou scroll arrière rapide** (clic sur le rail de 01 vers 04, puis retour) : voiture, toit, vue éclatée, nuit et LEDs reviennent exactement à l'état de la progression → testé en Task 1 (fonctions sans état) et Task 5 (`update` appelé dans le désordre donne le même état).
2. **Modèle arrivé après que l'utilisateur l'a dépassé** (scroll direct au chapitre 04 pendant le chargement) : rien ne plante, l'objet apparaît en fondu à sa place → testé en Task 4 (`update` sans modèles sur toute la plage) et Task 5 (`attach` tardif).
3. **Échec de téléchargement** (404, hors ligne) : caméra ou bâtiment → version statique ; autre modèle → la séquence continue sans lui → testé en Task 3 (`loadStages` avec faux chargeur).
4. **Départ de la page pendant le chargement** : les modèles qui arrivent après `cancel()` ne sont jamais ajoutés et sont libérés → testé en Task 3.
5. **Redimensionnement à travers 768 px** (fenêtre réduite en cours de scroll) : la 3D est démontée proprement (pin-spacer retiré, contexte WebGL libéré), la version statique s'affiche ; sur mobile, aucune requête `.glb` → vérifié en Task 8 (Playwright, filtre réseau).

---

### Task 1: Harnais de tests + chorégraphie pure (`timeline.ts`)

**Files:**
- Modify: `package.json` (script `"test": "node --test \"src/**/*.test.ts\""`)
- Modify: `tsconfig.json` (`"allowImportingTsExtensions": true` — autorisé car `noEmit: true`)
- Create: `src/components/scrollytelling/timeline.ts`
- Test: `src/components/scrollytelling/timeline.test.ts`

**Interfaces:**
- Consumes: `clamp01`, `smoothstep` de `./progress.ts`.
- Produces (toutes `(p: number) => …`, sans état) : `explodeAmount`, `calloutOpacity`, `nightAmount`, `ledGlow`, `blackout`, `carArrival`, `roofOpen` → `number` dans [0, 1] ; `isIrView(p): boolean` ; `formatHudClock(p): string` ; constantes `IR_VIEW: readonly [number, number] = [0.345, 0.435]`, `DUSK_LEVEL = 0.6`.

Courbes (smoothstep entre les bornes, valeurs pleines entre deux) :
| Fonction | Monte | Plein | Descend |
|---|---|---|---|
| `explodeAmount` | 0,08 → 0,15 | 0,15 → 0,22 | 0,22 → 0,28 |
| `calloutOpacity` | 0,13 → 0,16 | | 0,20 → 0,23 |
| `nightAmount` | 0,26 → 0,32 | 0,32 → 0,44 | 0,44 → 0,50 jusqu'à `DUSK_LEVEL`, puis constant |
| `ledGlow` | 0,27 → 0,31 | 0,31 → 0,46 | 0,46 → 0,50 |
| `blackout` | bosse de demi-largeur 0,012 centrée sur 0,345 et sur 0,435 (1 au centre) | | |
| `carArrival` | 0,64 → 0,74 | ensuite 1 | |
| `roofOpen` | 0,82 → 0,92 | ensuite 1 | |

`formatHudClock(p)` : `02:14:37` + `floor((clamp(p, 0.32, 0.44) - 0.32) * 600)` secondes, format `HH:MM:SS`.

- [ ] **Step 1: Write the failing test** — `timeline.test.ts` (`node:test` + `node:assert/strict`, import `./timeline.ts`) :
  - `explodeAmount` : `0` → 0 ; `0.15` → 1 ; `0.2` → 1 ; `0.28` → 0 ; `0.5` → 0.
  - `nightAmount` : `0.2` → 0 ; `0.32` → 1 ; `0.4` → 1 ; `0.5` → 0.6 ; `1` → 0.6.
  - `ledGlow` : `0.2` → 0 ; `0.4` → 1 ; `0.5` → 0.
  - `isIrView` : `0.34` → false ; `0.36` → true ; `0.43` → true ; `0.44` → false.
  - `blackout` : `0.345` → 1 ; `0.435` → 1 ; `0.3` → 0 ; `0.39` → 0.
  - `carArrival(0.6)` → 0, `carArrival(0.74)` → 1 ; `roofOpen(0.8)` → 0, `roofOpen(1)` → 1.
  - `formatHudClock(0.32)` → `'02:14:37'` ; `formatHudClock(0.44)` → `'02:15:49'` ; `formatHudClock(0)` → `'02:14:37'`.
  - **Sans état** : pour p = 0,9 puis 0,1 puis 0,9, chaque fonction rend la même valeur aux deux passages à 0,9.
  - Toutes les valeurs dans [0, 1] pour p ∈ {-0,5, 0, 0,5, 1, 1,5}.
- [ ] **Step 2:** `npm test` → FAIL (module `./timeline.ts` introuvable).
- [ ] **Step 3:** Implémenter `timeline.ts` selon le tableau ; ajouter le script et l'option tsconfig.
- [ ] **Step 4:** `npm test` → PASS ; `npx tsc --noEmit` → 0 erreur.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): chorégraphie pure pilotée par le scroll`

### Task 2: Chapitres à plages de progression + surcouches texte

**Files:**
- Modify: `src/components/scrollytelling/progress.ts`, `chapters.ts`, `ChapterOverlay.tsx`, `ProgressRail.tsx`
- Test: `src/components/scrollytelling/progress.test.ts`

**Interfaces:**
- Produces :
  - `type Range = readonly [number, number]` (dans `progress.ts`).
  - `chapterOpacity(progress: number, range: Range, isFirst: boolean, isLast: boolean): number` — fondu sur 15 % de la plage, comme aujourd'hui.
  - `chapterOffsetY(progress: number, range: Range, isFirst: boolean, isLast: boolean): number` — +40 → -40 px, mêmes règles qu'aujourd'hui.
  - `activeChapterIndex(progress: number, ranges: readonly Range[]): number`.
  - `rangeFill(progress: number, range: Range): number` (remplissage du rail).
  - `Chapter` gagne `range: Range` et `features?: readonly string[]` ; `CALLOUTS: readonly { id: CalloutId; label: string; part: string }[]` avec `type CalloutId = 'optics' | 'infrared' | 'ai'` et les parts `'lentille'`, `'led_ir'`, `'corps'`.
- Valeurs : plages `[0, 0.48]`, `[0.48, 0.64]`, `[0.64, 0.8]`, `[0.8, 1]` ; `focus` `0`, `0.56`, `0.72`, `1` ; chapitre 01 : `features` = les 3 libellés de `CALLOUTS`.

- [ ] **Step 1: Write the failing test** — `progress.test.ts` :
  - `chapterOpacity(0, [0, 0.48], true, false)` → 1 ; `chapterOpacity(0.48 + 0.16 * 0.15, [0.48, 0.64], false, false)` → 1 ; `chapterOpacity(0.3, [0.48, 0.64], false, false)` → 0 ; `chapterOpacity(1, [0.8, 1], false, true)` → 1.
  - `activeChapterIndex(0.3, ranges)` → 0 ; `(0.5)` → 1 ; `(0.7)` → 2 ; `(1)` → 3 ; `(-1)` → 0.
  - `rangeFill(0.56, [0.48, 0.64])` → 0.5.
- [ ] **Step 2:** `npm test` → FAIL (signatures).
- [ ] **Step 3:** Adapter `progress.ts`, `chapters.ts` ; `ChapterOverlay` et `ProgressRail` lisent `chapter.range`. `StaticChapters` affiche `features` en liste ; dans l'overlay animé, `features` est rendu en liste `sr-only` (les étiquettes 3D sont `aria-hidden`).
- [ ] **Step 4:** `npm test`, `npx tsc --noEmit`, `npx eslint src/components/scrollytelling` → OK.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): chapitres à plages de progression`

### Task 3: Allègement des modèles + chargement par étapes

**Files:**
- Move: `public/models/*.glb` → `assets-src/models/` (originaux, non servis)
- Create (générés) : `public/models/*.glb` optimisés
- Create: `src/components/scrollytelling/models/modelStages.ts`, `models/loadStages.ts`, `models/createModelLoader.ts`
- Test: `src/components/scrollytelling/models/loadStages.test.ts`

**Interfaces:**
- Produces :
  - `type ModelFile = 'security-camera' | 'batiment' | 'agent-securite' | 'voiture-noire' | 'client-costume' | 'agent-protection-rapprochee' | 'prof' | 'eleves'`
  - `type StageId = 'camera' | 'building' | 'escort' | 'academy'`
  - `MODEL_STAGES: readonly { id: StageId; files: readonly ModelFile[] }[]` dans l'ordre : camera `[security-camera]` · building `[batiment, agent-securite]` · escort `[voiture-noire, client-costume, agent-protection-rapprochee]` · academy `[prof, eleves]`.
  - `FATAL_FILES: readonly ModelFile[] = ['security-camera', 'batiment']` ; `modelUrl(file: ModelFile): string` → `/models/${file}.glb`.
  - `interface LoadedModel { scene: THREE.Group; animations: THREE.AnimationClip[] }` : seul type de modèle consommé par la scène (un `GLTF` y est assignable ; les tests fabriquent des `LoadedModel` sans transtypage).
  - `loadStages<T>(load: (url: string) => Promise<T>, cb: { onModel(file: ModelFile, model: T): void; onFatal(file: ModelFile, error: unknown): void; dispose(model: T): void }): { cancel(): void; done: Promise<void> }` — étapes en séquence, fichiers d'une étape en parallèle ; un fichier fatal en échec → `onFatal` et arrêt ; un fichier non fatal en échec → ignoré ; après `cancel()`, tout modèle reçu passe par `dispose` et jamais par `onModel`.
  - `createModelLoader(): (url: string) => Promise<GLTF>` — `GLTFLoader` + `setMeshoptDecoder(MeshoptDecoder)` (navigateur uniquement, non testé).

- [ ] **Step 1: Optimiser les modèles.** Déplacer les originaux dans `assets-src/models/`, puis pour chaque fichier :
  `npx --yes @gltf-transform/cli@4 optimize assets-src/models/<f>.glb public/models/<f>.glb --compress meshopt --texture-compress webp --texture-size 1024 --join false --flatten false --palette false --instance false`
  avec en plus `--simplify true --simplify-ratio 0.4 --simplify-error 0.001` pour les 5 fichiers de personnages, `--simplify false` pour les autres. `--join/--flatten/--palette false` sont obligatoires : le code dépend des noms de nœuds et du matériau `led_ir`.
- [ ] **Step 2: Vérifier.** Relancer le script d'inspection (structure JSON des GLB) sur `public/models/` : mêmes noms de nœuds qu'avant pour `security-camera` (12 pièces) et `batiment` (`toit`, `salle_de_cours`, vitrages), animations présentes (`Attente`, `Rouler`, `Ouverture`), extension `EXT_meshopt_compression`, total < 7 Mo. Si une silhouette est abîmée à l'œil (Task 8), remonter `--simplify-ratio` pour ce fichier.
- [ ] **Step 3: Write the failing test** — `loadStages.test.ts` avec un faux `load` (promesses contrôlées, `T = { url: string; disposed: boolean }`) :
  - ordre : `onModel` reçoit `security-camera` avant tout fichier de `building`, et `building` complet avant `escort`.
  - `voiture-noire` rejeté → `onModel` appelé pour les 7 autres, `onFatal` jamais appelé.
  - `batiment` rejeté → `onFatal('batiment', err)`, aucune étape `escort`/`academy` chargée.
  - `cancel()` pendant l'étape `escort` → les modèles résolus ensuite sont passés à `dispose`, `onModel` n'est plus appelé, `done` se résout.
- [ ] **Step 4:** `npm test` → FAIL, puis implémenter `modelStages.ts` + `loadStages.ts` + `createModelLoader.ts`, puis `npm test` → PASS ; `tsc` + eslint OK.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): modèles allégés et chargement par étapes`

### Task 4: Contrôleur de scène, environnement jour/nuit et caméra éclatée

**Files:**
- Create: `scene/layout.ts`, `scene/explode.ts`, `scene/securityCamera.ts`
- Rewrite: `scene/environment.ts`, `scene/createScene.ts`
- Test: `scene/explode.test.ts`, `scene/createScene.test.ts`

**Interfaces:**
- Consumes : `timeline.ts` (Task 1), `ModelFile` et `LoadedModel` (Task 3), `CALLOUTS`/`CalloutId` (Task 2).
- Produces :
  - `layout.ts` (valeurs de départ, à régler à l'œil en Task 8, unités = mètres, façade du bâtiment en +Z) : `CAMERA_MOUNT = (5.4, 3.1, 5.5)`, `CAMERA_SCALE = 0.12`, `AGENT_POS = (-0.8, 0, 7.2)`, `CAR_PARKED = (3.2, 0, 9.0)`, `CAR_ROTATION_Y = -Math.PI / 2`, `CAR_START_X = 16`, `CLIENT_POS = (2.6, 0, 7.6)`, `APR_POS = (1.6, 0, 7.9)`, `PROF_POS = (0, 0, -2.8)`, `CLASSROOM_FLOOR_Y = 3.47`. Points d'appui : `anchors: SceneAnchors = { device, lens, entrance, escort, classroom }` (`THREE.Vector3`, calculés depuis ces constantes, donc disponibles avant tout chargement).
  - `EXPLODE_AXIS = (0, -0.5, 1)` normalisé (axe optique, vers l'avant et le bas) ; `explodeOffset(part: string, amount: number): number` en unités du modèle : `platine` -0,9 · `anneau` -0,6 · `corps` -0,3 · `sphere` 0 · `facade` 0,35 · `led_supports` et `led_ir` 0,6 · `vitre` 0,9 · `fut` 1,2 · `bague` et `bague_interne` 1,45 · `lentille` 1,7 ; pièce inconnue → 0.
  - `createSceneController(): SceneController` avec
    ```ts
    interface SceneController {
      scene: THREE.Scene;
      anchors: SceneAnchors;
      irCamera: THREE.PerspectiveCamera;       // placée sur l'objectif, visée sur AGENT_POS (+0,9 m)
      overlayTargets: { callouts: Record<CalloutId, THREE.Object3D>; detection: THREE.Object3D };
      attach(file: ModelFile, model: LoadedModel): void;
      update(time: number, progress: number): void;
      dispose(): void;                          // géométries, matériaux, textures, mixers
    }
    ```
  - `environment.ts` : `createEnvironment(): { group: THREE.Group; setLighting(night: number, worldReveal: number): void }` — lumière studio sur la caméra (toujours), lumières du monde multipliées par `worldReveal`, couleur du fond/brouillard interpolée entre crépuscule et nuit, projecteur IR (spot depuis l'objectif) allumé seulement en vue IR. `worldReveal(p)` = 0 jusqu'à 0,30 puis smoothstep 0,30 → 0,50 (à ajouter dans `timeline.ts` avec son test : `worldReveal(0.2)` → 0, `worldReveal(0.5)` → 1).
  - `securityCamera.ts` : `attachSecurityCamera(model: LoadedModel, callouts: Record<CalloutId, THREE.Object3D>): { group: THREE.Group; update(p: number): void }` — échelle `CAMERA_SCALE`, montée à `CAMERA_MOUNT` visée vers l'entrée, chaque pièce décalée de `explodeOffset(nom, explodeAmount(p))` le long de `EXPLODE_AXIS` (position de repos mémorisée), émissif de `led_ir` = `ledGlow(p) * 4` ; les cibles d'étiquettes suivent `lentille`, `led_ir`, `corps`.
  - Matériaux importés : opacité animée de 0 à 1 sur 0,6 s après `attach` (fondu d'apparition).

- [ ] **Step 1: Write the failing tests**
  - `explode.test.ts` : `explodeOffset('lentille', 1)` > `explodeOffset('vitre', 1)` > `explodeOffset('facade', 1)` > 0 ; `explodeOffset('platine', 1)` < 0 ; `explodeOffset('lentille', 0)` = 0 ; `explodeOffset('inconnu', 1)` = 0 ; `explodeOffset('lentille', 0.5)` = 0,85.
  - `createScene.test.ts` (three tourne sous Node sans WebGL) : `createSceneController()` puis `update(t, p)` pour p de -0,2 à 1,2 par pas de 0,01 sans exception ; `anchors.lens` et `anchors.classroom` définis avant tout `attach` ; `dispose()` deux fois sans exception.
  - Test « attach tardif » : un faux `LoadedModel` (`{ scene: new THREE.Group() avec un Mesh nommé 'lentille', animations: [] }`) attaché à p = 0,9 → `update(0, 0.15)` décale `lentille` par rapport à sa position à `update(0, 0)`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter `layout.ts`, `explode.ts`, `environment.ts`, `securityCamera.ts`, `createScene.ts` (le contrôleur délègue chaque `ModelFile` à son module ; Task 5 branche les autres).
- [ ] **Step 4:** `npm test`, `tsc`, eslint → OK.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): scène GLB, caméra éclatée et nuit`

### Task 5: Bâtiment, personnages et berline

**Files:**
- Rewrite: `scene/building.ts`, `scene/vehicle.ts`
- Create: `scene/characters.ts`
- Modify: `scene/createScene.ts` (brancher les modules)
- Test: `scene/vehicle.test.ts`, ajout dans `scene/createScene.test.ts`

**Interfaces:**
- Produces :
  - `attachBuilding(model: LoadedModel): { group: THREE.Group; update(p: number): void }` — animation `Ouverture` jouée par `mixer.setTime(roofOpen(p) * durée)`.
  - `carTransform(p: number): { x: number; wheelTurns: number }` (pur) : `x = CAR_PARKED.x + (CAR_START_X - CAR_PARKED.x) * (1 - carArrival(p))`, `wheelTurns` = distance parcourue / (π × 0,69 m).
  - `attachVehicle(model: LoadedModel): { group; update(p: number): void }` — position via `carTransform`, roues via l'animation `Rouler` (`setTime((wheelTurns % 1) * durée)`).
  - `attachCharacter(model: LoadedModel, placement: { position: THREE.Vector3; rotationY: number; floorY: number }): { group; update(dt: number): void }` — recalage au sol par `Box3` (pieds à `floorY`), boucle `Attente` via `AnimationMixer`.
  - `eleves` : coordonnées x/z du fichier conservées, recalées à `CLASSROOM_FLOOR_Y` ; `prof` à `PROF_POS` sur `CLASSROOM_FLOOR_Y`.

- [ ] **Step 1: Write the failing tests**
  - `vehicle.test.ts` : `carTransform(0.6).x` = `CAR_START_X` ; `carTransform(0.74).x` = `CAR_PARKED.x` ; `carTransform(1)` = `carTransform(0.8)` ; `wheelTurns` croît de 0,64 à 0,74 et vaut 0 à 0,64.
  - `createScene.test.ts` : avec un faux `LoadedModel` `batiment` (nœud `toit` + clip `Ouverture` d'une piste de translation), la position du toit à `update(0, 0.95)` puis `update(0, 0.1)` puis `update(0, 0.95)` est identique au premier et au troisième appel (Review Focus 1).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter `building.ts`, `vehicle.ts`, `characters.ts` et le branchement dans `createScene.ts`.
- [ ] **Step 4:** `npm test`, `tsc`, eslint → OK.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): bâtiment, personnages et berline`

### Task 6: Chemin caméra et vue infrarouge

**Files:**
- Rewrite: `cameraPath.ts`
- Create: `render/irPass.ts`, `overlay/projectToScreen.ts`
- Test: `overlay/projectToScreen.test.ts`, `cameraPath.test.ts`

**Interfaces:**
- Consumes : `SceneAnchors` (Task 4), `isIrView`, `blackout` (Task 1).
- Produces :
  - `createCameraPath(anchors: SceneAnchors): CameraPath` (même interface `sample(progress, outPos, outTarget)` qu'aujourd'hui). Images-clés (`at` → plan) : 0 gros plan trois-quarts sur `device` · 0,08 profil · 0,20 profil large (pièces écartées visibles) · 0,30 face à l'objectif · 0,345 tout contre `lens` · 0,44 derrière la caméra · 0,50 plan large bâtiment + caméra · 0,64 `entrance` · 0,80 `escort` · 0,90 au-dessus du bâtiment · 1 plongée sur `classroom`.
  - `createIrPass(): { render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, time: number): void; setSize(w: number, h: number): void; dispose(): void }` — rendu dans un `WebGLRenderTarget`, puis quad plein écran (`ShaderMaterial`) : luminance, courbe de contraste, grain animé par `time`, vignettage, centre légèrement surexposé.
  - `projectToScreen(obj: THREE.Object3D, camera: THREE.Camera, width: number, height: number, out: { x: number; y: number; visible: boolean }): void`.

- [ ] **Step 1: Write the failing tests**
  - `projectToScreen.test.ts` : caméra en (0, 0, 5) visant l'origine, objet à l'origine → `x = w/2`, `y = h/2`, `visible = true` ; objet derrière la caméra → `visible = false`.
  - `cameraPath.test.ts` : `sample(0.345)` place la caméra à moins de 0,3 m de `anchors.lens` ; `sample(p)` donne des positions finies pour p de 0 à 1 ; `sample(1)` regarde `anchors.classroom`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implémenter `cameraPath.ts`, `projectToScreen.ts`, `irPass.ts`.
- [ ] **Step 4:** `npm test`, `tsc`, eslint → OK.
- [ ] **Step 5: Commit** (avec accord) — `feat(scrollytelling): chemin caméra et vision infrarouge`

### Task 7: Branchement : hook, surcouches, mobile statique

**Files:**
- Rewrite: `useScrollScene.ts`
- Create: `renderFrame.ts`, `CameraCallouts.tsx`, `IrHud.tsx`
- Modify: `SecurityScrollytelling.tsx`
- Delete (accord donné) : `scene/ajaxCamera.ts`, `scene/figures.ts`, `scene/academyRoom.ts`, `scene/materials.ts` (et toute référence)

**Interfaces:**
- Consumes : tout ce qui précède.
- Produces :
  - `useScrollScene(refs: { pin; canvasHost; overlays: RefObject<HTMLDivElement | null> }, enabled: boolean): { progress: number; status: 'idle' | 'loading' | 'ready' | 'failed'; scrollToProgress(p: number): void }`.
  - `createFrameRenderer({ renderer, controller, path, irPass, overlayRoot }): { render(time: number, progress: number): void; setSize(w: number, h: number): void }` — vue normale ou `irPass` selon `isIrView(p)` ; écrit `transform`/`opacity` des éléments `[data-overlay="optics|infrared|ai|detection"]` de `overlayRoot` (étiquettes projetées avec la caméra principale et `calloutOpacity(p)` ; cadre de détection projeté avec `irCamera`).
  - `CameraCallouts` : 3 étiquettes (`CALLOUTS`), trait + point, `aria-hidden`. `IrHud({ progress })` : `CAM 01 · IR · REC ●` (point rouge clignotant, désactivé si `prefers-reduced-motion`), `formatHudClock(progress)`, cadre « Personne détectée », coins de visée ; visible seulement si `isIrView(progress)`. Voile noir piloté par `blackout(progress)`.
- Règles du hook : `SCROLL_SCREENS = 6` ; renderer + ScrollTrigger créés au montage comme aujourd'hui ; `loadStages(createModelLoader(), …)` démarré par un IntersectionObserver `rootMargin: '100% 0px'` ; `status` passe à `ready` dès `security-camera` attaché, à `failed` sur `onFatal` ; démontage : `cancel()` du chargement puis nettoyage existant + `irPass.dispose()` + `controller.dispose()`.
- `SecurityScrollytelling` : `useIsDesktop()` (même patron `useSyncExternalStore` que `usePrefersReducedMotion`, requête `(min-width: 768px)`, valeur serveur `false`) ; `staticMode = reducedMotion || !isDesktop || status === 'failed'` ; indicateur de chargement discret centré tant que `status !== 'ready'`.

- [ ] **Step 1:** Implémenter `renderFrame.ts`, `CameraCallouts.tsx`, `IrHud.tsx`, le nouveau hook et le composant racine ; supprimer les 4 fichiers obsolètes.
- [ ] **Step 2:** `npm test`, `npx tsc --noEmit`, `npx eslint src/components/scrollytelling`, `npm run build` → OK.
- [ ] **Step 3: Commit** (avec accord) — `feat(scrollytelling): séquence GLB complète, statique sur mobile`

### Task 8: Réglages à l'œil et vérification réelle

**Files:**
- Modify : `scene/layout.ts`, `cameraPath.ts`, `scene/environment.ts` (valeurs uniquement)

- [ ] **Step 1:** Serveur de dev, page `/expertises`, Playwright en 1440 × 900 : captures à p ≈ 0 · 0,18 · 0,30 · 0,40 · 0,50 · 0,58 · 0,72 · 0,95. Critères : caméra nette et cadrée au hero ; pièces écartées sans se traverser, étiquettes sur les bonnes pièces ; LEDs rouges visibles ; vue IR lisible avec l'agent encadré ; personnages posés au sol ; berline garée sans traverser les personnages ; toit levé et salle visible avec prof et élèves. Ajuster `layout.ts` / images-clés / lumières jusqu'à ce que chaque capture soit propre.
- [ ] **Step 2:** Clic sur le rail 01 → 04 → 01 : états identiques à un scroll normal (Review Focus 1). Recharger avec le réseau limité et scroller direct au chapitre 04 : pas d'erreur console, modèles qui apparaissent en fondu (Review Focus 2).
- [ ] **Step 3:** Bloquer `/models/batiment.glb` (route Playwright) → version statique affichée ; bloquer `/models/voiture-noire.glb` → séquence sans berline, pas d'erreur bloquante (Review Focus 3).
- [ ] **Step 4:** 390 × 844 : version statique, `browser_network_requests` filtré sur `\.glb` → aucune requête. Fenêtre 1440 → 700 px en cours de scroll : passage propre en statique, plus de pin-spacer ni de canvas dans le DOM (Review Focus 5). Naviguer vers une autre page pendant le chargement : aucune erreur console (Review Focus 4).
- [ ] **Step 5:** `npm test`, `npx tsc --noEmit`, `npx eslint src/components/scrollytelling`, `npm run build` → OK. Supprimer `.playwright-mcp/` produit par les captures.
- [ ] **Step 6: Commit** (avec accord) — `feat(scrollytelling): réglages de cadrage et d'éclairage`
