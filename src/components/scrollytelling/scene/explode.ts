// Vue éclatée de la caméra : écartement de chaque pièce le long de l'axe optique
import * as THREE from 'three';

// Axe optique dans le repère du modèle : vers l'avant (+Z) et légèrement vers le bas
export const EXPLODE_AXIS = new THREE.Vector3(0, -0.5, 1).normalize();

// Écartement maximal (unités du modèle) ; négatif = la pièce recule vers la fixation
const OFFSETS: Readonly<Record<string, number>> = {
  platine: -0.9,
  anneau: -0.6,
  corps: -0.3,
  sphere: 0,
  facade: 0.35,
  led_supports: 0.6,
  led_ir: 0.6,
  vitre: 0.9,
  fut: 1.2,
  bague: 1.45,
  bague_interne: 1.45,
  lentille: 1.7,
};

export const explodeOffset = (part: string, amount: number): number => (OFFSETS[part] ?? 0) * amount;
