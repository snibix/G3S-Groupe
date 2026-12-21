import * as THREE from 'three';
import type { SceneMaterials } from './materials';

export const BACKGROUND_COLOR = 0x0b1222;

// Sol, trottoir, route, arbres maquette et lampadaires
export function buildEnvironment(mats: SceneMaterials): THREE.Group {
  const env = new THREE.Group();

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mats.ground);
  ground.rotation.x = -Math.PI / 2;
  env.add(ground);

  // Trottoir devant le bâtiment
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(18, 0.06, 1.2), mats.sidewalk);
  sidewalk.position.set(0, 0.03, 2.6);
  env.add(sidewalk);

  // Marquage au sol de la route (tirets)
  const dashGeo = new THREE.BoxGeometry(0.8, 0.01, 0.08);
  for (let x = -12; x <= 12; x += 1.6) {
    const dash = new THREE.Mesh(dashGeo, mats.clayGrey);
    dash.position.set(x, 0.005, 5.6);
    env.add(dash);
  }

  // Arbres de maquette : sphère blanche sur tronc fin
  const trunkGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8);
  const crownGeo = new THREE.IcosahedronGeometry(0.55, 1);
  const treeSpots: [number, number][] = [
    [-5.2, -1],
    [-6.4, 1.6],
    [5.4, -1.4],
    [6.8, 0.8],
    [-8, -3],
    [8.5, -2.5],
  ];
  for (const [x, z] of treeSpots) {
    const trunk = new THREE.Mesh(trunkGeo, mats.clayGrey);
    trunk.position.set(x, 0.45, z);
    const crown = new THREE.Mesh(crownGeo, mats.clay);
    crown.position.set(x, 1.25, z);
    env.add(trunk, crown);
  }

  // Lampadaires avec lumière chaude
  const postGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.6, 8);
  const headGeo = new THREE.BoxGeometry(0.3, 0.05, 0.12);
  for (const x of [-6, 6]) {
    const post = new THREE.Mesh(postGeo, mats.graphite);
    post.position.set(x, 1.3, 3.3);
    const head = new THREE.Mesh(headGeo, mats.windowLit);
    head.position.set(x, 2.6, 3.3);
    const light = new THREE.PointLight(0xffd9a0, 6, 7, 2);
    light.position.set(x, 2.5, 3.3);
    env.add(post, head, light);
  }

  return env;
}

// Éclairage nocturne : ciel froid, lune directionnelle qui porte les ombres
export function buildLights(isMobile: boolean): THREE.Group {
  const lights = new THREE.Group();

  lights.add(new THREE.HemisphereLight(0xbfd4ff, 0x0b1222, 0.9));

  const moon = new THREE.DirectionalLight(0xdbe7ff, 1.6);
  moon.position.set(-6, 10, 8);
  moon.castShadow = !isMobile;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.left = -10;
  moon.shadow.camera.right = 10;
  moon.shadow.camera.top = 10;
  moon.shadow.camera.bottom = -10;
  moon.shadow.camera.near = 1;
  moon.shadow.camera.far = 30;
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.02;
  // Ombres adoucies (PCFShadowMap + rayon de flou)
  moon.shadow.radius = 4;
  lights.add(moon);

  // Contre-jour bleuté pour détacher les volumes du fond
  const rim = new THREE.DirectionalLight(0x60a5fa, 0.6);
  rim.position.set(8, 4, -8);
  lights.add(rim);

  return lights;
}
