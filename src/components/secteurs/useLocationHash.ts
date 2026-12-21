'use client';

import { useCallback, useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getSnapshot = () => window.location.hash.slice(1);
// Côté serveur, aucune ancre : le premier élément est affiché par défaut
const getServerSnapshot = () => '';

// Lit l'ancre de l'URL (sans « # ») et permet de la remplacer sans ajouter d'entrée d'historique ni faire défiler.
export function useLocationHash() {
  const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setHash = useCallback((value: string) => {
    window.history.replaceState(null, '', `#${value}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, []);

  return [hash, setHash] as const;
}
