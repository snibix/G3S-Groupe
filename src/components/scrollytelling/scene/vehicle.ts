import * as THREE from 'three';
import type { SceneMaterials } from './materials';

// Berline de maquette ; l'avant est orienté vers -x (sens d'arrivée)
export function buildVehicle(mats: SceneMaterials): THREE.Group {
  const car = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.95), mats.graphite);
  body.position.y = 0.36;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.38, 0.88), mats.tinted);
  cabin.position.set(0.1, 0.76, 0);
  car.add(body, cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.12, 20);
  wheelGeo.rotateX(Math.PI / 2);
  for (const x of [-0.7, 0.7]) {
    for (const z of [-0.45, 0.45]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.suit);
      wheel.position.set(x, 0.19, z);
      car.add(wheel);
    }
  }

  const lampGeo = new THREE.BoxGeometry(0.03, 0.07, 0.2);
  for (const z of [-0.3, 0.3]) {
    const head = new THREE.Mesh(lampGeo, mats.ceilingLight);
    head.position.set(-1.1, 0.42, z);
    const tail = new THREE.Mesh(lampGeo, mats.tailLight);
    tail.position.set(1.1, 0.42, z);
    car.add(head, tail);
  }

  return car;
}
