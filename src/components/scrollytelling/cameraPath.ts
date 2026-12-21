import * as THREE from 'three';
import type { SceneAnchors } from './scene/createScene';
import { clamp01 } from './progress';

export interface CameraPath {
  sample(progress: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): void;
}

interface Keyframe {
  at: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Plan-séquence : caméra Ajax → bâtiment + agent → escorte VIP → salle Academy
function buildKeyframes(a: SceneAnchors): Keyframe[] {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  return [
    // 01 — plein cadre sur la caméra de surveillance
    { at: 0, pos: v(-2.3, 3.55, 5.0), target: a.ajaxLens.clone() },
    // 01 → 02 — on passe derrière la caméra : on voit ce qu'elle filme
    { at: 0.2, pos: v(-5.6, 4.3, 3.9), target: a.entrance.clone() },
    // 02 — révélation du bâtiment gardé par l'agent
    { at: 0.36, pos: v(-3.2, 1.5, 8.2), target: a.entrance.clone() },
    // 03 — contre-plongée sur l'escorte VIP
    { at: 0.6, pos: v(8.4, 0.55, 7.6), target: a.vipGroup.clone() },
    // 04 — face à la baie vitrée de l'étage
    { at: 0.8, pos: v(0, 3.4, 6.0), target: a.academyBoard.clone() },
    // 04 — à l'intérieur de la salle de cours
    { at: 1, pos: v(0, 3.25, 1.3), target: a.academyBoard.clone() },
  ];
}

export function createCameraPath(anchors: SceneAnchors): CameraPath {
  const keys = buildKeyframes(anchors);
  const last = keys.length - 1;
  const posCurve = new THREE.CatmullRomCurve3(keys.map((k) => k.pos), false, 'centripetal');
  const targetCurve = new THREE.CatmullRomCurve3(keys.map((k) => k.target), false, 'centripetal');

  return {
    sample(progress, outPos, outTarget) {
      const p = clamp01(progress);
      // Segment courant, avec ralenti à chaque image-clé (petits « temps d'arrêt »)
      let i = 0;
      while (i < last - 1 && p >= keys[i + 1].at) i++;
      const span = keys[i + 1].at - keys[i].at;
      const local = easeInOutCubic(clamp01((p - keys[i].at) / span));
      // getPoint (et non getPointAt) : les points de contrôle sont répartis uniformément en t
      const t = (i + local) / last;
      posCurve.getPoint(t, outPos);
      targetCurve.getPoint(t, outTarget);
    },
  };
}
