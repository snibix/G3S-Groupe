import * as THREE from 'three';
import type { SceneMaterials } from './materials';

export interface BuiltAjaxCamera {
  group: THREE.Group;
  lens: THREE.Mesh;
  // Anime le balayage de la caméra et la pulsation du faisceau
  animate(time: number): void;
}

const MAST_POSITION = new THREE.Vector3(-3.6, 0, 3.2);
const MAST_HEIGHT = 3.2;
// Point visé par la caméra : le parvis devant l'entrée
const AIM_POINT = new THREE.Vector3(0.5, 0, 5);
const PAN_AMPLITUDE = 0.35;

export function buildAjaxCamera(mats: SceneMaterials): BuiltAjaxCamera {
  const group = new THREE.Group();

  // Mât et bras de fixation
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, MAST_HEIGHT, 12), mats.clayGrey);
  mast.position.set(MAST_POSITION.x, MAST_HEIGHT / 2, MAST_POSITION.z);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16), mats.graphite);
  collar.position.set(MAST_POSITION.x, MAST_HEIGHT - 0.1, MAST_POSITION.z);
  group.add(mast, collar);

  // Pivot horizontal (pan) puis inclinaison (tilt) : l'avant de la tête est en +z
  const headOrigin = new THREE.Vector3(MAST_POSITION.x, MAST_HEIGHT + 0.08, MAST_POSITION.z);
  const pan = new THREE.Group();
  pan.position.copy(headOrigin);
  const tilt = new THREE.Group();
  pan.add(tilt);
  group.add(pan);

  const aim = AIM_POINT.clone().sub(headOrigin);
  const baseYaw = Math.atan2(aim.x, aim.z);
  tilt.rotation.x = Math.atan2(-aim.y, Math.hypot(aim.x, aim.z));

  // Corps cylindrique blanc type BulletCam
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 32), mats.clay);
  body.rotation.x = Math.PI / 2;
  body.position.z = 0.05;
  // Visière
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.2), mats.clay);
  hood.position.set(0, 0.12, 0.15);
  // Face avant noire brillante + objectif
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 32), mats.tinted);
  face.rotation.x = Math.PI / 2;
  face.position.z = 0.265;
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.035, 24, 16), mats.accentCyan);
  lens.position.z = 0.27;
  // Rotule
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), mats.clay);
  joint.position.set(0, -0.1, -0.05);
  tilt.add(body, hood, face, lens, joint);

  // Voyant d'état
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mats.accentCyan);
  statusLed.position.set(0.06, 0.05, 0.27);
  tilt.add(statusLed);

  // Faisceau de détection : cône dont la pointe est sur l'objectif
  const coneLength = 5;
  const coneGeo = new THREE.ConeGeometry(1.4, coneLength, 32, 1, true);
  coneGeo.rotateX(-Math.PI / 2);
  coneGeo.translate(0, 0, coneLength / 2 + 0.27);
  const cone = new THREE.Mesh(coneGeo, mats.scanCone);
  cone.renderOrder = 3;
  tilt.add(cone);

  const animate = (time: number) => {
    pan.rotation.y = baseYaw + Math.sin(time * 0.6) * PAN_AMPLITUDE;
    mats.scanCone.opacity = 0.08 + Math.sin(time * 2) * 0.03;
    statusLed.visible = Math.sin(time * 4) > -0.3;
  };
  animate(0);

  return { group, lens, animate };
}
