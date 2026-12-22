// Rendu d'une image : caméra du plan-séquence ou vue infrarouge, puis surcouches HTML
// positionnées directement dans le DOM (aucun re-render React par image)
import * as THREE from 'three';
import { CALLOUTS } from './chapters';
import { createCameraPath } from './cameraPath';
import { projectToScreen, type ScreenPoint } from './overlay/projectToScreen';
import { createIrPass } from './render/irPass';
import type { SceneController } from './scene/createScene';
import { withEverythingDrawn } from './scene/modelUtils';
import { blackout, calloutOpacity, formatHudClock, isIrView } from './timeline';

// Champ horizontal minimal pour garder le cadrage sur écran étroit
const MIN_HORIZONTAL_FOV = 50;
const BASE_FOV = 42;
const MAX_FOV = 75;
const DESKTOP_BREAKPOINT = 1024;

const toRad = THREE.MathUtils.degToRad;
const toDeg = THREE.MathUtils.radToDeg;

function verticalFov(aspect: number): number {
  const fromHorizontal = toDeg(2 * Math.atan(Math.tan(toRad(MIN_HORIZONTAL_FOV) / 2) / aspect));
  return Math.min(MAX_FOV, Math.max(BASE_FOV, fromHorizontal));
}

export interface FrameRenderer {
  render(time: number, progress: number): void;
  // Shaders (écran et vue infrarouge), géométries et textures d'un modèle de la scène
  // préparés avant son premier affichage
  warmUp(model: THREE.Object3D): Promise<void>;
  setSize(width: number, height: number): void;
  dispose(): void;
}

interface FrameDeps {
  renderer: THREE.WebGLRenderer;
  controller: SceneController;
  overlayRoot: HTMLElement | null;
}

export function createFrameRenderer({ renderer, controller, overlayRoot }: FrameDeps): FrameRenderer {
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.02, 120);
  const path = createCameraPath(controller.anchors);
  const irPass = createIrPass();
  // Cible minuscule du rendu de préchauffe (rien n'est affiché à l'écran)
  const warmTarget = new THREE.WebGLRenderTarget(1, 1);
  let disposed = false;
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const point: ScreenPoint = { x: 0, y: 0, visible: false };
  let width = 1;
  let height = 1;

  // Éléments de surcouche repérés par leur attribut data-overlay
  const overlays = new Map<string, HTMLElement>();
  overlayRoot?.querySelectorAll<HTMLElement>('[data-overlay]').forEach((el) => {
    if (el.dataset.overlay) overlays.set(el.dataset.overlay, el);
  });

  const place = (id: string, target: THREE.Object3D, view: THREE.Camera, opacity: number) => {
    const el = overlays.get(id);
    if (!el) return;
    projectToScreen(target, view, width, height, point);
    const visible = point.visible ? opacity : 0;
    el.style.opacity = String(visible);
    if (visible > 0) el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
  };

  const setOpacity = (id: string, opacity: number) => {
    const el = overlays.get(id);
    if (el) el.style.opacity = String(opacity);
  };

  let clock = '';
  const updateOverlays = (progress: number, ir: boolean) => {
    const labels = calloutOpacity(progress);
    for (const { id } of CALLOUTS) place(id, controller.overlayTargets.callouts[id], camera, labels);
    controller.irCamera.updateMatrixWorld();
    place('detection', controller.overlayTargets.detection, controller.irCamera, ir ? 1 : 0);
    setOpacity('ir-hud', ir ? 1 : 0);
    setOpacity('blackout', blackout(progress));
    const nextClock = formatHudClock(progress);
    const clockEl = overlays.get('ir-clock');
    if (clockEl && nextClock !== clock) {
      clock = nextClock;
      clockEl.textContent = nextClock;
    }
  };

  return {
    async warmUp(model) {
      // Sans cela, la première image où un modèle apparaît (recul, vue infrarouge, escorte)
      // compile ses shaders et envoie géométrie et textures à la carte graphique :
      // l'image se fige en plein scroll. Shaders écran et infrarouge compilés en parallèle…
      const { scene, irCamera } = controller;
      await Promise.all([renderer.compileAsync(model, camera, scene), irPass.compile(renderer, model, irCamera, scene)]);
      if (disposed) return;
      // … puis un rendu hors écran où seul ce modèle est forcé : géométries, textures, shaders d'ombre
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(warmTarget);
      withEverythingDrawn(model, () => renderer.render(scene, camera));
      renderer.setRenderTarget(previous);
    },
    render(time, progress) {
      controller.update(time, progress);
      path.sample(progress, camPos, camTarget);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
      camera.updateMatrixWorld();
      const ir = isIrView(progress);
      if (ir) irPass.render(renderer, controller.scene, controller.irCamera, time);
      else renderer.render(controller.scene, camera);
      updateOverlays(progress, ir);
    },
    setSize(w, h) {
      width = w;
      height = h;
      const pixelRatio = renderer.getPixelRatio();
      irPass.setSize(Math.round(w * pixelRatio), Math.round(h * pixelRatio));
      camera.aspect = w / h;
      camera.fov = verticalFov(camera.aspect);
      // Grand écran : on décale le cadre pour laisser le texte à gauche
      if (w >= DESKTOP_BREAKPOINT) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      controller.irCamera.aspect = w / h;
      controller.irCamera.updateProjectionMatrix();
    },
    dispose() {
      disposed = true;
      irPass.dispose();
      warmTarget.dispose();
    },
  };
}
