// Implantation de la scène (mètres). Bâtiment centré à l'origine, façade avant vers +Z.
// Valeurs de départ, réglées à l'œil sur le rendu réel.
import * as THREE from 'three';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Caméra de surveillance : point de fixation (origine du modèle), échelle et orientation.
// Fixée au plafond de l'avancée de l'étage (dessous de dalle à 3,15 m, entre z 4 et 5,1) :
// le dessus du socle (0,6 dans le repère du modèle) touche la dalle
export const CAMERA_SCALE = 0.12;
export const CAMERA_MOUNT = v(5.4, 3.15 - 0.6 * CAMERA_SCALE, 4.9);
// Position de la lentille dans le repère du modèle (avant mise à l'échelle)
export const LENS_LOCAL = v(0, -0.56, 0.47);

// Personnages et véhicule. La berline se gare au-delà des bornes lumineuses du parvis
// (dernière rangée en z = 8,8) ; le client et son agent l'attendent côté rue
export const AGENT_POS = v(2.3, 0, 6.2);
export const CLIENT_POS = v(2.4, 0, 11.6);
export const APR_POS = v(1.3, 0, 12.1);
export const CAR_PARKED = v(0.8, 0, 10.4);
// Berline orientée vers -X : elle arrive de la droite
export const CAR_ROTATION_Y = -Math.PI / 2;
export const CAR_START_X = 16;

// Salle de cours à l'étage
export const CLASSROOM_FLOOR_Y = 3.47;
export const PROF_POS = v(0, 0, -2.8);
// Vitrine de l'étage (façade avant) : plan z, bas et haut du vitrage, montants tous les 2 m en x
export const VITRINE = { z: 4.72, bottom: 3.53, top: 6.33, mullionSpacing: 2 } as const;
// Fond de la classe : derrière la dernière rangée de chaises, plafond de la salle
export const CLASSROOM_BACK_Z = 3.5;
export const CLASSROOM_CEILING_Y = 6.3;

// La caméra vise l'agent posté à l'entrée (hauteur du torse)
export const CAMERA_AIM = AGENT_POS.clone().add(v(0, 0.9, 0));
export const CAMERA_YAW = Math.atan2(CAMERA_AIM.x - CAMERA_MOUNT.x, CAMERA_AIM.z - CAMERA_MOUNT.z);

export interface SceneAnchors {
  device: THREE.Vector3;
  lens: THREE.Vector3;
  entrance: THREE.Vector3;
  escort: THREE.Vector3;
  classroom: THREE.Vector3;
}

// Points d'appui du chemin caméra, connus avant tout chargement de modèle
export function computeAnchors(): SceneAnchors {
  const lensOffset = LENS_LOCAL.clone()
    .multiplyScalar(CAMERA_SCALE)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), CAMERA_YAW);
  return {
    device: CAMERA_MOUNT.clone().add(v(0, -0.03, 0)),
    lens: CAMERA_MOUNT.clone().add(lensOffset),
    entrance: v(AGENT_POS.x, 1.1, AGENT_POS.z - 0.6),
    escort: v((CLIENT_POS.x + CAR_PARKED.x) / 2, 1.0, (CLIENT_POS.z + CAR_PARKED.z) / 2),
    // Le formateur et le tableau, vus depuis le fond de la classe
    classroom: v(-0.5, CLASSROOM_FLOOR_Y + 1.2, PROF_POS.z - 0.4),
  };
}
