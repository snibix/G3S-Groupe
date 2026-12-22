'use client';

import dynamic from 'next/dynamic';
import { useCallback, useState, useSyncExternalStore, type ReactNode } from 'react';
import { LoadingNotice } from './LoadingNotice';
import { useFirstInteraction } from './useFirstInteraction';

// Emplacement réservé tant que le moteur 3D n'est pas là
function ScenePlaceholder() {
  return (
    <div className="relative h-screen w-full">
      <LoadingNotice />
    </div>
  );
}

// Moteur 3D dans un module séparé : téléchargé seulement quand la visite peut s'afficher
const ScrollScene = dynamic(() => import('./ScrollScene'), { ssr: false, loading: ScenePlaceholder });

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
// Pas de 3D sur mobile : le contenu de repli est affiché sous cette largeur
const DESKTOP_QUERY = '(min-width: 768px)';

// Abonnement à une media query ; côté serveur (et à l'hydratation) on suppose le contenu de
// repli, aucun WebGL n'est monté avant de connaître l'appareil
function useMediaQuery(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

interface SecurityScrollytellingProps {
  // Contenu affiché sans la 3D : mobile, mouvements réduits, WebGL ou modèles indisponibles
  fallback: ReactNode;
  // Ancre visée par le lien « Passer l'animation » (visible au focus clavier)
  skipTo?: string;
}

// Plan-séquence 3D des métiers G3S, piloté par le scroll (ordinateur uniquement)
export default function SecurityScrollytelling({ fallback, skipTo }: SecurityScrollytellingProps) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY, true);
  const isDesktop = useMediaQuery(DESKTOP_QUERY, false);
  // Un échec (WebGL, modèle indispensable) bascule définitivement sur le contenu de repli
  const [failed, setFailed] = useState(false);
  const handleFailed = useCallback(() => setFailed(true), []);
  // Le moteur attend le premier geste du visiteur : le haut de page passe en priorité
  const interacted = useFirstInteraction();

  if (reducedMotion || !isDesktop || failed) return <>{fallback}</>;

  return (
    <section aria-labelledby="scrollytelling-title" className="relative bg-[#0b1222] text-white">
      {skipTo && (
        <a
          href={skipTo}
          className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-24 focus:z-30 focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-sky"
        >
          Passer l&apos;animation
        </a>
      )}
      <h2 id="scrollytelling-title" className="sr-only">
        Quatre métiers, un seul interlocuteur : sécurité électronique, sécurité privée, protection rapprochée et
        formation
      </h2>
      {interacted ? <ScrollScene onFailed={handleFailed} /> : <ScenePlaceholder />}
    </section>
  );
}
