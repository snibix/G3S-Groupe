// Plan-séquence : démo produit de la caméra → vue infrarouge → bâtiment → escorte → salle de cours
import * as THREE from 'three';
import { clamp01 } from './progress.ts';
import { SHOTS } from './timeline.ts';
import { CAMERA_AIM, CAMERA_YAW, CLASSROOM_FLOOR_Y, type SceneAnchors } from './scene/layout.ts';

export interface CameraPath {
  sample(progress: number, outPos: THREE.Vector3, outTarget: THREE.Vector3): void;
}

interface Keyframe {
  at: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const UP = new THREE.Vector3(0, 1, 0);

const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function buildKeyframes(a: SceneAnchors): Keyframe[] {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // Direction vers laquelle regarde la caméra de surveillance (horizontale) et son axe optique
  const facing = v(Math.sin(CAMERA_YAW), 0, Math.cos(CAMERA_YAW));
  const optical = v(0, -0.5, 1).normalize().applyAxisAngle(UP, CAMERA_YAW);
  // Point autour de la caméra : angle (rad) depuis sa face avant, distance et hauteur relatives
  const orbit = (angle: number, distance: number, height: number) =>
    a.device.clone().addScaledVector(facing.clone().applyAxisAngle(UP, angle), distance).add(v(0, height, 0));
  // Lente avancée vers la cible pendant un plan tenu
  const pushIn = (pos: THREE.Vector3, target: THREE.Vector3, distance: number) =>
    pos.clone().addScaledVector(target.clone().sub(pos).normalize(), distance);
  const entrancePos = v(-2.5, 1.6, 11.5);
  const escortPos = v(9, 1.3, 15);
  // Fond de la classe, à hauteur d'homme, juste derrière la vitrine (carreau centré en x = 1)
  const classroomPos = v(1, CLASSROOM_FLOOR_Y + 1.65, 4.15);

  return [
    // Hero : trois-quarts face, la caméra seule dans le noir
    { at: 0, pos: orbit(0.6, 0.75, -0.05), target: a.device.clone() },
    // Début de la décomposition : vue de profil
    { at: 0.08, pos: orbit(-1.4, 0.8, 0.05), target: a.device.clone() },
    // Vue éclatée complète : profil élargi, pièces étalées vers l'avant
    { at: 0.2, pos: orbit(-1.3, 1.5, 0.2), target: a.device.clone().addScaledVector(facing, 0.12) },
    // Remontage et nuit : face à l'objectif
    { at: 0.3, pos: orbit(0, 0.6, -0.3), target: a.lens.clone() },
    // Plongée dans l'objectif (bascule en vue infrarouge)
    { at: 0.345, pos: a.lens.clone().addScaledVector(optical, 0.12), target: a.lens.clone() },
    // Sortie de la vue IR : derrière la caméra, sous l'avancée de l'étage, on voit ce qu'elle filme
    { at: 0.44, pos: orbit(Math.PI, 0.5, -0.1), target: CAMERA_AIM.clone() },
    // Recul : la caméra est fixée au bâtiment
    { at: SHOTS.building[0], pos: v(12, 5, 16), target: v(2, 2.5, 5) },
    // 02 — l'agent posté à l'entrée (plan tenu)
    { at: SHOTS.entrance[0], pos: entrancePos, target: a.entrance.clone() },
    { at: SHOTS.entrance[1], pos: pushIn(entrancePos, a.entrance, 0.5), target: a.entrance.clone() },
    // 03 — contre-plongée sur l'escorte et la berline (plan tenu)
    { at: SHOTS.escort[0], pos: escortPos, target: a.escort.clone() },
    { at: SHOTS.escort[1], pos: pushIn(escortPos, a.escort, 0.5), target: a.escort.clone() },
    // 04 — face à la vitrine de l'étage : la salle de cours éclairée
    { at: SHOTS.academy[0], pos: v(1, CLASSROOM_FLOOR_Y + 1.5, 8.6), target: v(0.5, CLASSROOM_FLOOR_Y + 1.1, 0) },
    // 04 — la caméra traverse la vitrine et s'installe au fond de la classe, jusqu'à la fin
    { at: 0.96, pos: classroomPos, target: a.classroom.clone() },
    { at: SHOTS.academy[1], pos: pushIn(classroomPos, a.classroom, 0.4), target: a.classroom.clone() },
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
