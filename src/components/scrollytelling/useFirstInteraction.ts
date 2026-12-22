'use client';

import { useEffect, useState } from 'react';

// Gestes qui signalent un visiteur présent (souris, molette, clavier, toucher, défilement)
const INTERACTION_EVENTS = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart', 'scroll'] as const;

// Vrai dès le premier geste du visiteur, ou tout de suite si la page est déjà défilée
// (retour arrière, ancre). Sert à différer un téléchargement lourd (moteur 3D) : il ne
// concurrence plus l'affichage du haut de page ni les audits automatiques, qui ne bougent pas.
export function useFirstInteraction(): boolean {
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    const options: AddEventListenerOptions = { passive: true, once: true };
    const markInteracted = () => setInteracted(true);
    const stop = () => INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, markInteracted, options));
    if (window.scrollY > 0) {
      queueMicrotask(markInteracted);
      return;
    }
    INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, markInteracted, options));
    return stop;
  }, []);

  return interacted;
}
