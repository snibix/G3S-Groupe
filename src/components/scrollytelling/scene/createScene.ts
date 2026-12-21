import * as THREE from 'three';
import { createMaterials } from './materials';
import { BACKGROUND_COLOR, buildEnvironment, buildLights } from './environment';
import { BUILDING, buildBuilding } from './building';
import { buildAjaxCamera } from './ajaxCamera';
import { createFigureFactory } from './figures';
import { buildVehicle } from './vehicle';
import { buildAcademyRoom } from './academyRoom';
import { smoothstep } from '../progress';

export interface SceneAnchors {
  ajaxLens: THREE.Vector3;
  entrance: THREE.Vector3;
  vipGroup: THREE.Vector3;
  academyBoard: THREE.Vector3;
}

export interface BuiltScene {
  scene: THREE.Scene;
  anchors: SceneAnchors;
  animate(time: number, progress: number): void;
  dispose(): void;
}

// Fenêtres de progression des événements de la scène
const CAR_ARRIVAL: [number, number] = [0.45, 0.62];
const GLASS_FADE: [number, number] = [0.78, 0.88];
const ROOM_LIGHT: [number, number] = [0.72, 0.85];

const VIP_POSITION = new THREE.Vector3(5.4, 0, 4.6);
const CAR_PARKED_X = 4.4;
const CAR_START_OFFSET = 7;
const FACADE_GLASS_OPACITY = 0.3;
const ROOM_LIGHT_INTENSITY = 6;

export function createScene({ isMobile }: { isMobile: boolean }): BuiltScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BACKGROUND_COLOR);
  scene.fog = new THREE.Fog(BACKGROUND_COLOR, 8, 28);

  const mats = createMaterials();
  const makeFigure = createFigureFactory(mats);

  scene.add(buildLights(isMobile), buildEnvironment(mats));

  const building = buildBuilding(mats);
  scene.add(building.group);

  const ajax = buildAjaxCamera(mats);
  scene.add(ajax.group);

  // Chapitre 02 : agent posté devant l'entrée, lumière de l'auvent
  const guard = makeFigure('guard');
  guard.position.set(0.95, 0.06, BUILDING.frontZ + 0.55);
  scene.add(guard);
  const canopyLight = new THREE.PointLight(0xffe2b0, 5, 5, 2);
  canopyLight.position.set(0, 1.85, BUILDING.frontZ + 0.7);
  scene.add(canopyLight);

  // Chapitre 03 : client VIP entouré de trois agents de protection + berline
  const vip = makeFigure('vip');
  vip.position.copy(VIP_POSITION);
  scene.add(vip);
  const cpoOffsets: [number, number][] = [
    [-0.65, 0.5],
    [0.7, 0.35],
    [0.05, 1.0],
  ];
  for (const [dx, dz] of cpoOffsets) {
    const cpo = makeFigure('cpo');
    cpo.position.set(VIP_POSITION.x + dx, 0, VIP_POSITION.z + dz);
    scene.add(cpo);
  }
  const car = buildVehicle(mats);
  car.position.set(CAR_PARKED_X + CAR_START_OFFSET, 0, 3.5);
  scene.add(car);

  // Chapitre 04 : salle de cours à l'étage
  const room = buildAcademyRoom(mats, makeFigure);
  scene.add(room.group);

  // Ombres portées uniquement sur desktop
  if (!isMobile) {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial && !obj.material.transparent) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  scene.updateMatrixWorld(true);
  const anchors: SceneAnchors = {
    ajaxLens: ajax.lens.getWorldPosition(new THREE.Vector3()),
    entrance: new THREE.Vector3(0.4, 1.0, BUILDING.frontZ + 0.3),
    vipGroup: VIP_POSITION.clone().add(new THREE.Vector3(-0.3, 0.9, 0)),
    academyBoard: room.board.getWorldPosition(new THREE.Vector3()),
  };

  const animate = (time: number, progress: number) => {
    ajax.animate(time);

    const arrival = smoothstep(CAR_ARRIVAL[0], CAR_ARRIVAL[1], progress);
    car.position.x = CAR_PARKED_X + CAR_START_OFFSET * (1 - arrival);

    const glass = 1 - smoothstep(GLASS_FADE[0], GLASS_FADE[1], progress);
    mats.facadeGlass.opacity = FACADE_GLASS_OPACITY * glass;
    building.facadeGlass.visible = glass > 0.01;

    room.light.intensity = ROOM_LIGHT_INTENSITY * smoothstep(ROOM_LIGHT[0], ROOM_LIGHT[1], progress);
  };

  // Libère toutes les géométries et matériaux de la scène
  const dispose = () => {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        geometries.add(obj.geometry);
        const list: THREE.Material[] = Array.isArray(obj.material) ? obj.material : [obj.material];
        list.forEach((m) => materials.add(m));
      }
      if (obj instanceof THREE.DirectionalLight || obj instanceof THREE.PointLight) obj.shadow.dispose();
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { scene, anchors, animate, dispose };
}
