'use client';

import { useCallback, useRef, useState } from 'react';
import { CHAPTERS } from './chapters';
import { CameraCallouts } from './CameraCallouts';
import { ChapterOverlay } from './ChapterOverlay';
import { IrHud } from './IrHud';
import { LoadingNotice } from './LoadingNotice';
import { ProgressRail } from './ProgressRail';
import { useScrollScene, type SceneStatus } from './useScrollScene';

// Moteur de la visite 3D (three.js, GSAP) : module chargé à la demande, jamais sur mobile.
// onFailed doit être stable : il est appelé si la scène ne peut pas être affichée.
export default function ScrollScene({ onFailed }: { onFailed: () => void }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const overlaysRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<SceneStatus>('idle');
  const report = useCallback(
    (next: SceneStatus) => {
      setStatus(next);
      if (next === 'failed') onFailed();
    },
    [onFailed]
  );
  const { progress, scrollToProgress } = useScrollScene(
    { pin: pinRef, canvasHost: canvasHostRef, overlays: overlaysRef },
    report
  );
  const handleSelect = useCallback(
    (index: number) => scrollToProgress(CHAPTERS[index].focus),
    [scrollToProgress]
  );

  return (
    // Wrapper stable : ScrollTrigger déplace le bloc épinglé dans un pin-spacer,
    // React doit donc retirer ce wrapper et non le bloc lui-même
    <div>
      <div ref={pinRef} className="relative h-screen w-full overflow-hidden">
        <div ref={canvasHostRef} className="absolute inset-0" aria-hidden="true" />
        <div ref={overlaysRef} className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
          <CameraCallouts />
          <IrHud />
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy to-transparent"
          aria-hidden="true"
        />
        {status !== 'ready' && <LoadingNotice />}
        <ChapterOverlay progress={progress} />
        <ProgressRail progress={progress} onSelect={handleSelect} />
      </div>
    </div>
  );
}
