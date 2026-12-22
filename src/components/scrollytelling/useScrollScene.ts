'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createSceneController } from './scene/createScene';
import { disposeObject } from './scene/modelUtils';
import { createModelLoader } from './models/createModelLoader';
import { loadStages, type StageRun } from './models/loadStages';
import { createFrameRenderer } from './renderFrame';

gsap.registerPlugin(ScrollTrigger);

// Longueur de scroll de la séquence, en hauteurs d'écran
const SCROLL_SCREENS = 6;
// Lissage de la progression (inertie de la caméra), indépendant du nombre d'images/s
const SMOOTHING_RATE = 6;
// Durée de l'animation d'entrée de page (template.tsx) avant re-mesure du pin
const PAGE_INTRO_MS = 600;
// Le téléchargement des modèles démarre quand la section est à moins d'un écran
const PRELOAD_MARGIN = '100% 0px';

interface ScrollSceneRefs {
  pin: RefObject<HTMLDivElement | null>;
  canvasHost: RefObject<HTMLDivElement | null>;
  overlays: RefObject<HTMLDivElement | null>;
}

export type SceneStatus = 'idle' | 'loading' | 'ready' | 'failed';

export interface ScrollSceneState {
  progress: number;
  scrollToProgress: (progress: number) => void;
}

// La scène vit tant que le composant est monté ; l'état de chargement est remonté via setStatus
// (qui doit être stable : un nouveau setStatus recrée la scène)
export function useScrollScene(refs: ScrollSceneRefs, setStatus: (status: SceneStatus) => void): ScrollSceneState {
  const [progress, setProgress] = useState(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const pin = refs.pin.current;
    const host = refs.canvasHost.current;
    if (!pin || !host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      // WebGL indisponible : le texte reste affiché en mode statique
      queueMicrotask(() => setStatus('failed'));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const controller = createSceneController();
    const frame = createFrameRenderer({ renderer, controller, overlayRoot: refs.overlays.current });
    // Décor commun (sol, lumières, image infrarouge) préparé avant l'arrivée des modèles
    frame.warmUp(controller.scene).catch(() => undefined);

    const resize = () => {
      const w = pin.clientWidth;
      const h = pin.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h);
      frame.setSize(w, h);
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

    // Section à l'écran : la boucle de rendu tourne (sinon elle est suspendue)
    let visible = false;

    // Chargement par étapes, déclenché à l'approche de la section
    let loading: StageRun | null = null;
    const startLoading = () => {
      setStatus('loading');
      loading = loadStages(createModelLoader(), {
        onModel: (file, gltf) => {
          // Hors écran, pas de fondu : il ne progresserait pas (boucle suspendue) et retarderait la préchauffe
          const attached = controller.attach(file, gltf, { fade: visible });
          // Préparation non bloquante, une fois les matériaux dans leur état final ;
          // en cas d'échec, le rendu compile à la demande comme avant
          attached?.settled.then(() => frame.warmUp(attached.root)).catch(() => undefined);
          if (file === 'security-camera') setStatus('ready');
        },
        onFatal: () => setStatus('failed'),
        dispose: (gltf) => disposeObject(gltf.scene),
      });
    };
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        preload.disconnect();
        startLoading();
      },
      { rootMargin: PRELOAD_MARGIN }
    );
    preload.observe(pin);

    // Boucle de rendu, suspendue hors écran
    const timer = new THREE.Timer();
    let rafId = 0;
    const tick = (timestamp: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      timer.update(timestamp);
      const dt = Math.min(timer.getDelta(), 0.5);
      smoothed += (target - smoothed) * (1 - Math.exp(-SMOOTHING_RATE * dt));
      if (Math.abs(target - smoothed) < 1e-4) smoothed = target;
      frame.render(timer.getElapsed(), smoothed);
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
      // Les modèles encore en route seront libérés à leur arrivée
      loading?.cancel();
      preload.disconnect();
      cancelAnimationFrame(rafId);
      timer.dispose();
      io.disconnect();
      window.clearTimeout(introTimer);
      ScrollTrigger.removeEventListener('refresh', resize);
      trigger.kill(true);
      triggerRef.current = null;
      frame.dispose();
      controller.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [refs.pin, refs.canvasHost, refs.overlays, setStatus]);

  // Scroll vers une progression donnée de la séquence (navigation par chapitre)
  const scrollToProgress = useCallback((p: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const top = trigger.start + (trigger.end - trigger.start) * p;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  return { progress, scrollToProgress };
}
