// Sol, lumières jour/nuit, éclairage studio de la caméra et projecteur infrarouge
import * as THREE from 'three';
import { AGENT_POS, CAMERA_AIM, computeAnchors } from './layout.ts';

// Couleurs du ciel : crépuscule bleu-nuit → nuit noire
const DUSK_COLOR = new THREE.Color(0x1a2a4a);
const NIGHT_COLOR = new THREE.Color(0x05080f);
// Fond du hero : noir légèrement bleuté, la caméra seule est éclairée
const HERO_COLOR = new THREE.Color(0x0b1222);

const HEMI_INTENSITY = 1.1;
const KEY_INTENSITY = 2.6;
const RIM_INTENSITY = 0.8;
const STUDIO_INTENSITY = 40;
const IR_INTENSITY = 60;
// Part de lumière restante en pleine nuit
const NIGHT_FLOOR = 0.3;
// Applique chaude au-dessus de l'entrée (éclaire l'agent posté)
const ENTRANCE_INTENSITY = 10;

export interface Environment {
  group: THREE.Group;
  background: THREE.Color;
  fog: THREE.Fog;
  // night : 0 crépuscule → 1 nuit noire ; worldReveal : 0 monde invisible → 1 monde éclairé
  setLighting(night: number, worldReveal: number): void;
  // Projecteur infrarouge (invisible à l'œil, il éclaire la vue de la caméra)
  setIrIlluminator(on: boolean): void;
  dispose(): void;
}

export function createEnvironment(): Environment {
  const group = new THREE.Group();
  const anchors = computeAnchors();

  // Grand sol sombre au-delà de la parcelle du bâtiment
  const groundGeometry = new THREE.PlaneGeometry(200, 200);
  const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.95 });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  group.add(ground);

  const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x10141c, HEMI_INTENSITY);

  // Lumière principale (lune / fin de jour) qui porte les ombres
  const key = new THREE.DirectionalLight(0xdbe7ff, KEY_INTENSITY);
  key.position.set(-8, 14, 12);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;

  // Contre-jour bleuté pour détacher les volumes du fond
  const rim = new THREE.DirectionalLight(0x60a5fa, RIM_INTENSITY);
  rim.position.set(10, 6, -10);

  // Éclairage studio de la caméra : toujours allumé, cône serré pour ne pas éclairer le décor
  const studio = new THREE.SpotLight(0xffffff, STUDIO_INTENSITY, 3, Math.PI / 9, 0.6, 2);
  studio.position.copy(anchors.device).add(new THREE.Vector3(-0.8, 0.9, 1.2));
  studio.target.position.copy(anchors.device);

  // Lumière d'appoint côté vue éclatée, pour éviter le contre-jour
  const fill = new THREE.SpotLight(0xdbe7ff, STUDIO_INTENSITY * 0.6, 3, Math.PI / 8, 0.7, 2);
  fill.position.copy(anchors.device).add(new THREE.Vector3(-0.7, 0.5, -1.1));
  fill.target.position.copy(anchors.device);

  // Illuminateur infrarouge : part de l'objectif vers l'entrée
  const ir = new THREE.SpotLight(0xffffff, 0, 18, Math.PI / 6, 0.5, 1.2);
  ir.position.copy(anchors.lens);
  ir.target.position.copy(CAMERA_AIM.clone().lerp(AGENT_POS, 0.3));

  const entrance = new THREE.PointLight(0xffd9a0, 0, 9, 1.6);
  entrance.position.set(AGENT_POS.x, 2.9, AGENT_POS.z - 1.2);

  group.add(hemi, key, rim, studio, studio.target, fill, fill.target, ir, ir.target, entrance);

  const background = HERO_COLOR.clone();
  const fog = new THREE.Fog(HERO_COLOR.getHex(), 14, 45);
  const sky = new THREE.Color();

  return {
    group,
    background,
    fog,
    setLighting(night, worldReveal) {
      const level = worldReveal * (1 - night * (1 - NIGHT_FLOOR));
      hemi.intensity = HEMI_INTENSITY * level;
      key.intensity = KEY_INTENSITY * level;
      rim.intensity = RIM_INTENSITY * Math.max(level, 0.25);
      entrance.intensity = ENTRANCE_INTENSITY * worldReveal;
      // Sol masqué pendant la démo produit
      ground.visible = worldReveal > 0;
      sky.copy(DUSK_COLOR).lerp(NIGHT_COLOR, night);
      background.copy(HERO_COLOR).lerp(sky, worldReveal);
      fog.color.copy(background);
    },
    setIrIlluminator(on) {
      ir.intensity = on ? IR_INTENSITY : 0;
    },
    dispose() {
      groundGeometry.dispose();
      groundMaterial.dispose();
      key.shadow.dispose();
      studio.shadow.dispose();
      fill.shadow.dispose();
      ir.shadow.dispose();
    },
  };
}
