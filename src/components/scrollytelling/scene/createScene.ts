// Contrôleur de la scène 3D : reçoit les modèles au fil du chargement et applique
// l'état de la chorégraphie pour une progression donnée
import * as THREE from 'three';
import { CALLOUTS, type CalloutId } from '../chapters.ts';
import type { LoadedModel, ModelFile } from '../models/modelStages.ts';
import { escortReveal, isIrView, nightAmount, worldReveal } from '../timeline.ts';
import { createEnvironment } from './environment.ts';
import { attachCharacter, type CharacterPlacement } from './characters.ts';
import {
  AGENT_POS,
  APR_POS,
  CAMERA_AIM,
  CLASSROOM_FLOOR_Y,
  CLIENT_POS,
  PROF_POS,
  computeAnchors,
  type SceneAnchors,
} from './layout.ts';
import { createFader, createOpacityControl, disposeObject, enableShadows } from './modelUtils.ts';
import { attachSecurityCamera } from './securityCamera.ts';
import { attachVehicle } from './vehicle.ts';

export type { SceneAnchors } from './layout.ts';

export interface SceneController {
  scene: THREE.Scene;
  anchors: SceneAnchors;
  // Point de vue de la caméra de surveillance (vue infrarouge)
  irCamera: THREE.PerspectiveCamera;
  overlayTargets: { callouts: Record<CalloutId, THREE.Object3D>; detection: THREE.Object3D };
  // Renvoie l'objet ajouté à la scène et une promesse résolue quand ses matériaux sont dans leur
  // état final (fin du fondu d'apparition) ; null si le contrôleur est déjà libéré.
  // fade: false quand personne ne voit la scène (section hors écran) : pas de fondu
  attach(
    file: ModelFile,
    model: LoadedModel,
    options?: { fade?: boolean }
  ): { root: THREE.Object3D; settled: Promise<void> } | null;
  update(time: number, progress: number): void;
  dispose(): void;
}

type CharacterFile = 'agent-securite' | 'client-costume' | 'agent-protection-rapprochee' | 'prof' | 'eleves';

// Placement des personnages (orientations réglées à l'œil)
const CHARACTERS: Record<CharacterFile, CharacterPlacement> = {
  'agent-securite': { position: AGENT_POS, rotationY: 0, floorY: 0 },
  'client-costume': { position: CLIENT_POS, rotationY: 0.6, floorY: 0 },
  'agent-protection-rapprochee': { position: APR_POS, rotationY: 0.95, floorY: 0 },
  prof: { position: PROF_POS, rotationY: 0, floorY: CLASSROOM_FLOOR_Y },
  // Les élèves sont déjà disposés dans le fichier : seule la hauteur est recalée
  eleves: { position: new THREE.Vector3(0, 0, 0), rotationY: 0, floorY: CLASSROOM_FLOOR_Y },
};

// Arrivent avec la berline (chapitre 03)
const ESCORT_FILES: readonly ModelFile[] = ['client-costume', 'agent-protection-rapprochee'];

// Mise à jour d'un modèle attaché : temps réel (animations en boucle) et progression du scroll
type ModelUpdater = (delta: number, progress: number) => void;

export function createSceneController(): SceneController {
  const scene = new THREE.Scene();
  const env = createEnvironment();
  scene.add(env.group);
  scene.background = env.background;
  scene.fog = env.fog;

  const anchors = computeAnchors();

  const irCamera = new THREE.PerspectiveCamera(55, 16 / 9, 0.05, 60);
  irCamera.position.copy(anchors.lens);
  irCamera.lookAt(CAMERA_AIM);

  // Cibles des surcouches HTML, rattachées à leur pièce quand la caméra arrive
  const callouts = Object.fromEntries(
    CALLOUTS.map(({ id }) => {
      const target = new THREE.Object3D();
      target.position.copy(anchors.device);
      scene.add(target);
      return [id, target];
    })
  ) as Record<CalloutId, THREE.Object3D>;
  const detection = new THREE.Object3D();
  detection.position.copy(AGENT_POS).add(new THREE.Vector3(0, 1.0, 0));
  scene.add(detection);

  const fader = createFader();
  const updaters: ModelUpdater[] = [];
  const roots: THREE.Object3D[] = [];
  let lastTime = 0;
  let lastProgress = 0;
  let disposed = false;

  const attachModel = (file: ModelFile, model: LoadedModel): THREE.Object3D => {
    switch (file) {
      case 'security-camera': {
        const camera = attachSecurityCamera(model, callouts);
        updaters.push((_, p) => camera.update(p));
        return camera.group;
      }
      case 'batiment':
        // Le bâtiment reste fermé : la caméra entre dans la salle de cours par la vitrine
        return model.scene;
      case 'voiture-noire': {
        const car = attachVehicle(model);
        updaters.push((_, p) => car.update(p));
        return car.group;
      }
      default: {
        const character = attachCharacter(model, CHARACTERS[file]);
        updaters.push((delta) => character.update(delta));
        if (ESCORT_FILES.includes(file)) {
          const setOpacity = createOpacityControl(character.group);
          updaters.push((_, p) => setOpacity(escortReveal(p)));
        }
        return character.group;
      }
    }
  };

  return {
    scene,
    anchors,
    irCamera,
    overlayTargets: { callouts, detection },
    attach(file, model, options) {
      if (disposed) {
        disposeObject(model.scene);
        return null;
      }
      const root = attachModel(file, model);
      // Pendant la démo produit, le décor est masqué : la caméra est seule à l'écran
      if (file !== 'security-camera') {
        updaters.push((_, p) => {
          if (worldReveal(p) === 0) root.visible = false;
          else if (!ESCORT_FILES.includes(file)) root.visible = true;
        });
      }
      enableShadows(root);
      scene.add(root);
      roots.push(root);
      // État immédiatement cohérent avec la progression courante
      for (const update of updaters) update(0, lastProgress);
      // Fondu seulement pour un modèle déjà à l'écran : un modèle masqué garde ses matériaux
      // dans leur état final, celui que la préchauffe des shaders doit voir
      const fade = root.visible && options?.fade !== false;
      const settled = fade ? fader.add(root, lastTime) : Promise.resolve();
      return { root, settled };
    },
    update(time, progress) {
      const delta = Math.min(Math.max(time - lastTime, 0), 0.1);
      lastTime = time;
      lastProgress = progress;
      env.setLighting(nightAmount(progress), worldReveal(progress));
      env.setIrIlluminator(isIrView(progress));
      for (const update of updaters) update(delta, progress);
      fader.update(time);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      roots.forEach(disposeObject);
      env.dispose();
      scene.clear();
    },
  };
}
