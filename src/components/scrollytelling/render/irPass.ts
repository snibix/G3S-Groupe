// Vision nocturne : la scène vue par la caméra de surveillance, rendue dans une texture
// puis retraitée en plein écran (monochrome, grain, vignettage, point chaud de l'illuminateur)
import * as THREE from 'three';

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D tScene;
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec3 color = texture2D(tScene, vUv).rgb;
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    // Gain du capteur : la scène sombre devient lisible
    luma = pow(clamp(luma * 2.4, 0.0, 1.0), 0.8);
    float d = distance(vUv, vec2(0.5));
    // Point chaud de l'illuminateur infrarouge puis vignettage
    luma += 0.1 * (1.0 - smoothstep(0.0, 0.45, d));
    luma *= 1.0 - smoothstep(0.38, 0.85, d);
    // Grain animé et légères lignes de balayage
    luma += (hash(floor(vUv * uResolution) + floor(uTime * 24.0)) - 0.5) * 0.14;
    luma += 0.025 * sin(vUv.y * uResolution.y * 1.5);
    gl_FragColor = vec4(vec3(clamp(luma, 0.0, 1.0)) * vec3(0.93, 1.0, 0.96), 1.0);
    #include <colorspace_fragment>
  }
`;

export interface IrPass {
  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, time: number): void;
  // Prépare les shaders de la vue infrarouge (variante « rendu dans une texture » de chaque matériau)
  // object : partie de la scène à préparer ; scene : scène complète (lumières, brouillard)
  compile(renderer: THREE.WebGLRenderer, object: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene): Promise<void>;
  setSize(width: number, height: number): void;
  dispose(): void;
}

export function createIrPass(): IrPass {
  const target = new THREE.WebGLRenderTarget(1, 1);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      tScene: { value: target.texture },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(geometry, material);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  return {
    render(renderer, scene, camera, time) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      material.uniforms.uTime.value = time;
      renderer.render(quadScene, quadCamera);
    },
    compile(renderer, object, camera, scene) {
      // compileAsync lit la cible de rendu courante au moment de l'appel
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      const scenePrograms = renderer.compileAsync(object, camera, scene);
      renderer.setRenderTarget(previous);
      return Promise.all([scenePrograms, renderer.compileAsync(quadScene, quadCamera)]).then(() => undefined);
    },
    setSize(width, height) {
      target.setSize(width, height);
      material.uniforms.uResolution.value.set(width, height);
    },
    dispose() {
      target.dispose();
      material.dispose();
      geometry.dispose();
    },
  };
}
