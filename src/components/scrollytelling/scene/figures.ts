import * as THREE from 'three';
import type { SceneMaterials } from './materials';

export type FigureRole = 'guard' | 'cpo' | 'vip' | 'trainer' | 'student';

// Silhouettes de maquette : capsules sans détail, la tenue se lit par la couleur
const FIGURE_SCALE = 0.82;

export function createFigureFactory(mats: SceneMaterials): (role: FigureRole) => THREE.Group {
  // Géométries partagées entre toutes les silhouettes
  const torsoGeo = new THREE.CapsuleGeometry(0.17, 0.5, 6, 16);
  const legGeo = new THREE.CapsuleGeometry(0.07, 0.55, 4, 10);
  const headGeo = new THREE.SphereGeometry(0.12, 20, 14);
  const capGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.05, 16);
  const bandGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16);
  const earGeo = new THREE.SphereGeometry(0.018, 8, 8);

  const torsoMaterial = (role: FigureRole): THREE.Material => {
    switch (role) {
      case 'guard':
        return mats.clayGrey;
      case 'cpo':
        return mats.suit;
      case 'trainer':
        return mats.accentAmber;
      default:
        return mats.clay;
    }
  };

  return (role) => {
    const figure = new THREE.Group();
    const body = new THREE.Group();
    figure.add(body);

    const legMat = role === 'cpo' ? mats.suit : mats.clayGrey;
    if (role !== 'student') {
      for (const x of [-0.08, 0.08]) {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(x, 0.345, 0);
        body.add(leg);
      }
    }

    const torso = new THREE.Mesh(torsoGeo, torsoMaterial(role));
    torso.position.y = 1.0;
    const head = new THREE.Mesh(headGeo, mats.clay);
    head.position.y = 1.55;
    body.add(torso, head);

    if (role === 'guard') {
      // Casquette + brassard bleu de l'agent
      const cap = new THREE.Mesh(capGeo, mats.graphite);
      cap.position.y = 1.65;
      const band = new THREE.Mesh(bandGeo, mats.accentBlue);
      band.position.y = 1.15;
      body.add(cap, band);
    }
    if (role === 'cpo') {
      // Oreillette
      const ear = new THREE.Mesh(earGeo, mats.accentPlatinum);
      ear.position.set(0.12, 1.55, 0);
      body.add(ear);
    }

    figure.scale.setScalar(FIGURE_SCALE);
    return figure;
  };
}
