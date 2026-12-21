import * as THREE from 'three';
import type { SceneMaterials } from './materials';
import type { FigureRole } from './figures';
import { BUILDING } from './building';

export interface BuiltAcademyRoom {
  group: THREE.Group;
  board: THREE.Mesh;
  light: THREE.PointLight;
}

// Salle de cours G3S Academy, à l'étage (coordonnées locales, sol à y = 0)
export function buildAcademyRoom(
  mats: SceneMaterials,
  makeFigure: (role: FigureRole) => THREE.Group
): BuiltAcademyRoom {
  const group = new THREE.Group();
  group.position.y = BUILDING.upperFloorY;
  const backZ = -BUILDING.depth / 2 + 0.16;

  // Tableau interactif lumineux au mur du fond
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.25, 0.05), mats.graphite);
  frame.position.set(0, 1.25, backZ);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.12), mats.board);
  board.position.set(0, 1.25, backZ + 0.03);
  group.add(frame, board);

  // Lignes de « contenu » sur le tableau
  const lineGeo = new THREE.PlaneGeometry(1, 0.04);
  const lines: [number, number, number][] = [
    [-0.5, 1.6, 1.1],
    [-0.62, 1.42, 0.85],
    [-0.62, 1.3, 0.85],
    [-0.62, 1.18, 0.85],
    [0.55, 1.2, 0.8],
  ];
  for (const [x, y, w] of lines) {
    const line = new THREE.Mesh(lineGeo, mats.clayGrey);
    line.scale.x = w;
    line.position.set(x, y, backZ + 0.035);
    group.add(line);
  }
  const logoBlock = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), mats.accentAmber);
  logoBlock.position.set(0.55, 1.42, backZ + 0.035);
  group.add(logoBlock);

  // Deux rangées de bureaux avec élèves assis face au tableau
  const deskGeo = new THREE.BoxGeometry(1.1, 0.06, 0.5);
  const deskLegGeo = new THREE.BoxGeometry(1.0, 0.64, 0.04);
  const laptopGeo = new THREE.BoxGeometry(0.3, 0.2, 0.02);
  for (const z of [-0.55, 0.35]) {
    for (const x of [-0.95, 0.95]) {
      const desk = new THREE.Mesh(deskGeo, mats.clay);
      desk.position.set(x, 0.7, z);
      const deskLeg = new THREE.Mesh(deskLegGeo, mats.clayGrey);
      deskLeg.position.set(x, 0.35, z - 0.2);
      const laptop = new THREE.Mesh(laptopGeo, mats.accentCyan);
      laptop.position.set(x, 0.84, z - 0.1);
      laptop.rotation.x = -0.25;
      group.add(desk, deskLeg, laptop);

      // Les élèves regardent le tableau (vers -z), assis derrière le bureau
      for (const dx of [-0.28, 0.28]) {
        const student = makeFigure('student');
        student.position.set(x + dx, 0, z + 0.42);
        student.rotation.y = Math.PI;
        group.add(student);
      }
    }
  }

  // Formateur debout à côté du tableau, tourné vers la salle
  const trainer = makeFigure('trainer');
  trainer.position.set(1.65, 0, backZ + 0.55);
  trainer.rotation.y = -0.4;
  group.add(trainer);

  // Dalles lumineuses au plafond
  const panelGeo = new THREE.PlaneGeometry(1.2, 0.4);
  for (const z of [-0.9, 0.6]) {
    for (const x of [-1.4, 1.4]) {
      const panel = new THREE.Mesh(panelGeo, mats.ceilingLight);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(x, BUILDING.upperHeight - 0.01, z);
      group.add(panel);
    }
  }

  // Lumière chaude de la salle (intensité animée au scroll)
  const light = new THREE.PointLight(0xffc977, 0, 7, 1.5);
  light.position.set(0, 1.8, 0);
  group.add(light);

  return { group, board, light };
}
