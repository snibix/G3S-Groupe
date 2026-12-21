'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createScene } from './scene/createScene';
import { createCameraPath } from './cameraPath';

gsap.registerPlugin(ScrollTrigger);

// Longueur de scroll de la séquence, en hauteurs d'écran
const SCROLL_SCREENS = 3.5;
// Lissage de la progression (inertie de la caméra), indépendant du nombre d'images/s
const SMOOTHING_RATE = 6;
// Champ horizontal minimal pour garder le cadrage en portrait
const MIN_HORIZONTAL_FOV = 50;
const BASE_FOV = 42;
const MAX_FOV = 75;
const DESKTOP_BREAKPOINT = 1024;
const MOBILE_BREAKPOINT = 768;
// Durée de l'animation d'entrée de page (template.tsx) avant re-mesure du pin
const PAGE_INTRO_MS = 600;

interface ScrollSceneRefs {
  pin: RefObject<HTMLDivElement | null>;
  canvasHost: RefObject<HTMLDivElement | null>;
}

export interface ScrollSceneState {
  progress: number;
  webglFailed: boolean;
  scrollToProgress: (progress: number) => void;
}

const toRad = THREE.MathUtils.degToRad;
const toDeg = THREE.MathUtils.radToDeg;

function verticalFov(aspect: number): number {
  const fromHorizontal = toDeg(2 * Math.atan(Math.tan(toRad(MIN_HORIZONTAL_FOV) / 2) / aspect));
  return Math.min(MAX_FOV, Math.max(BASE_FOV, fromHorizontal));
}

export function useScrollScene(refs: ScrollSceneRefs, enabled: boolean): ScrollSceneState {
  const [progress, setProgress] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const pin = refs.pin.current;
    const host = refs.canvasHost.current;
    if (!enabled || !pin || !host) return;

    const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
    } catch {
      // WebGL indisponible : le texte reste affiché en mode statique
      queueMicrotask(() => setWebglFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const built = createScene({ isMobile });
    const path = createCameraPath(built.anchors);
    const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.05, 80);
    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();

    const resize = () => {
      const w = pin.clientWidth;
      const h = pin.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov = verticalFov(camera.aspect);
      // Desktop : on décale le cadre pour laisser le texte à gauche
      if (w >= DESKTOP_BREAKPOINT) camera.setViewOffset(w, h, -w * 0.12, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    resize();

    let target = 0;
    let smoothed = 0;
    let reported = 0;
    const trigger = ScrollTrigger.create({
      trigger: pin,
      pin: true,
      start: 'top top',
      end: () => `+=${window.innerHeight * SCROLL_SCREENS}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        target = self.progress;
      },
    });
    triggerRef.current = trigger;
    target = trigger.progress;
    smoothed = target;

    // Boucle de rendu, suspendue hors écran
    const timer = new THREE.Timer();
    let rafId = 0;
    let visible = false;
    const tick = (timestamp: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.5);
      smoothed += (target - smoothed) * (1 - Math.exp(-SMOOTHING_RATE * dt));
      if (Math.abs(target - smoothed) < 1e-4) smoothed = target;
      path.sample(smoothed, camPos, camTarget);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
      built.animate(timer.getElapsed(), smoothed);
      renderer.render(built.scene, camera);
      if (Math.abs(smoothed - reported) > 0.002 || (smoothed !== reported && smoothed === target)) {
        reported = smoothed;
        setProgress(smoothed);
      }
      rafId = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && rafId === 0) rafId = requestAnimationFrame(tick);
    });
    io.observe(pin);

    // Le canvas est redimensionné après chaque recalcul de ScrollTrigger (resize, rotation),
    // quand le pin a ses nouvelles dimensions
    ScrollTrigger.addEventListener('refresh', resize);
    // Re-mesure une fois l'animation d'entrée de page terminée (décalage vertical du template)
    const introTimer = window.setTimeout(() => ScrollTrigger.refresh(), PAGE_INTRO_MS);

    return () => {
      cancelAnimationFrame(rafId);
      timer.dispose();
      io.disconnect();
      window.clearTimeout(introTimer);
      ScrollTrigger.removeEventListener('refresh', resize);
      trigger.kill(true);
      triggerRef.current = null;
      built.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [enabled, refs.pin, refs.canvasHost]);

  // Scroll vers une progression donnée de la séquence (navigation par chapitre)
  const scrollToProgress = useCallback((p: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const top = trigger.start + (trigger.end - trigger.start) * p;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  return { progress, webglFailed, scrollToProgress };
}
