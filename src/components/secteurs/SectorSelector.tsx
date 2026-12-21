'use client';

import { useRef, type KeyboardEvent } from 'react';
import { SECTORS } from '@/lib/secteurs-content';
import { cn } from '@/lib/utils';
import { CONTAINER } from '@/components/shared/styles';
import { SectorSheet } from './SectorSheet';
import { useLocationHash } from './useLocationHash';

const LAST = SECTORS.length - 1;

// Index du prochain onglet selon la touche pressée (navigation clavier des onglets ARIA)
function nextIndex(key: string, current: number): number | null {
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return current === LAST ? 0 : current + 1;
    case 'ArrowUp':
    case 'ArrowLeft':
      return current === 0 ? LAST : current - 1;
    case 'Home':
      return 0;
    case 'End':
      return LAST;
    default:
      return null;
  }
}

export function SectorSelector() {
  const [hash, setHash] = useLocationHash();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const found = SECTORS.findIndex((sector) => sector.id === hash);
  const activeIndex = found === -1 ? 0 : found;

  const select = (index: number) => setHash(SECTORS[index].id);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = nextIndex(event.key, index);
    if (target === null) return;
    event.preventDefault();
    select(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <section aria-labelledby="selector-title" className="bg-mist py-16 md:py-24">
      <div className={CONTAINER}>
        <h2 id="selector-title" className="font-display text-3xl font-bold uppercase text-navy md:text-4xl">
          Choisissez votre type de site
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Liste des secteurs : grille 2 colonnes sur mobile, colonne verticale sur desktop */}
          <div
            role="tablist"
            aria-label="Secteurs d'activité"
            aria-orientation="vertical"
            className="grid grid-cols-2 gap-2 lg:col-span-4 lg:grid-cols-1 lg:gap-0 lg:border-t lg:border-line"
          >
            {SECTORS.map((sector, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={sector.id}
                  id={sector.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${sector.id}-panel`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => select(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={cn(
                    'relative scroll-mt-28 rounded-lg px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-inset',
                    'lg:rounded-none lg:border-b lg:border-line lg:px-5 lg:py-5',
                    isActive ? 'bg-navy text-white lg:bg-white lg:text-navy' : 'bg-white text-navy hover:bg-white/70 lg:bg-transparent',
                  )}
                >
                  {/* Trait orange de l'onglet actif (desktop) */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 left-0 hidden w-[3px] bg-signal transition-transform duration-200 motion-reduce:transition-none lg:block',
                      isActive ? 'scale-y-100' : 'scale-y-0',
                    )}
                  />
                  <span className="block font-display text-lg font-bold leading-tight md:text-xl lg:text-2xl">{sector.name}</span>
                  <span
                    className={cn(
                      'mt-1 hidden font-sans text-sm lg:block',
                      isActive ? 'text-muted' : 'text-muted/90',
                    )}
                  >
                    {sector.examples}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Fiches : toutes présentes dans le HTML (indexables), une seule visible */}
          <div className="lg:col-span-8">
            {SECTORS.map((sector, index) => (
              <div
                key={sector.id}
                id={`${sector.id}-panel`}
                role="tabpanel"
                aria-labelledby={sector.id}
                tabIndex={0}
                hidden={index !== activeIndex}
                className="rounded-2xl bg-white p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal md:p-8 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
              >
                <SectorSheet sector={sector} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
