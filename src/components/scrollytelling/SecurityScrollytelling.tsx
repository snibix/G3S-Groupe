'use client';

import { useCallback, useRef, useSyncExternalStore } from 'react';
import { CHAPTERS } from './chapters';
import { ChapterOverlay, StaticChapters } from './ChapterOverlay';
import { ProgressRail } from './ProgressRail';
import { useScrollScene } from './useScrollScene';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

// Côté serveur (et à l'hydratation) on rend la version statique : aucun WebGL
// n'est monté avant de connaître la préférence de l'utilisateur
const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true
  );

// Plan-séquence 3D des métiers G3S, piloté par le scroll
export default function SecurityScrollytelling() {
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { progress, webglFailed, scrollToProgress } = useScrollScene(
    { pin: pinRef, canvasHost: canvasHostRef },
    !reducedMotion
  );

  const handleSelect = useCallback(
    (index: number) => scrollToProgress(CHAPTERS[index].focus),
    [scrollToProgress]
  );

  const staticMode = reducedMotion || webglFailed;

  return (
    <section aria-labelledby="scrollytelling-title" className="relative bg-[#0b1222] text-white">
      <h2 id="scrollytelling-title" className="sr-only">
        Nos métiers en mouvement : sécurité électronique, sécurité privée, protection rapprochée et formation
      </h2>
      {staticMode ? (
        <StaticChapters />
      ) : (
        // Wrapper stable : ScrollTrigger déplace le bloc épinglé dans un pin-spacer,
        // React doit donc retirer ce wrapper et non le bloc lui-même
        <div>
          <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
            <div ref={canvasHostRef} className="absolute inset-0" aria-hidden="true" />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy to-transparent"
              aria-hidden="true"
            />
            <ChapterOverlay progress={progress} />
            <ProgressRail progress={progress} onSelect={handleSelect} />
          </div>
        </div>
      )}
    </section>
  );
}
