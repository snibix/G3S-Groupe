'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LOGBOOK_ENTRIES, type LogbookEntry } from '@/lib/decouvrir-content';
import { cn } from '@/lib/utils';
import { CONTAINER } from '@/components/shared/styles';
import { useActiveIndex } from './useActiveIndex';

const TOTAL = LOGBOOK_ENTRIES.length;

// Grande année qui change au fil du défilement (décorative : l'info est dans la liste)
function ActiveYear({ entry }: { entry: LogbookEntry }) {
  const reduceMotion = useReducedMotion();
  const label = entry.shortDate ?? entry.date;

  return (
    // Taille unique pour toutes les années ; hauteur en « em » pour ne jamais rogner le haut des chiffres
    <div
      aria-hidden="true"
      className="relative h-[1.25em] overflow-hidden font-display text-[clamp(3.5rem,5.6vw,5.5rem)]"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={entry.id}
          className={cn(
            'absolute inset-x-0 bottom-0 block whitespace-nowrap font-bold leading-[1.2] tabular-nums',
            entry.planned ? 'text-transparent [-webkit-text-stroke:2px_var(--color-navy)]' : 'text-navy',
          )}
          initial={reduceMotion ? { opacity: 0 } : { y: '100%' }}
          animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { y: '-100%' }}
          transition={{ duration: reduceMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

// Jauge de progression : position dans le registre
function Progress({ activeIndex, className }: { activeIndex: number; className?: string }) {
  const ratio = (activeIndex + 1) / TOTAL;
  return (
    <div className={className}>
      <p className="font-sans text-sm tabular-nums text-muted">
        Entrée {activeIndex + 1} sur {TOTAL}
      </p>
      <div aria-hidden="true" className="mt-2 h-[3px] w-full rounded-full bg-line">
        <div
          className="h-full origin-left rounded-full bg-signal transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}

export function LogbookTimeline() {
  const { activeIndex, setItemRef } = useActiveIndex<HTMLLIElement>(TOTAL);
  const active = LOGBOOK_ENTRIES[activeIndex];

  return (
    <section id="parcours" aria-labelledby="parcours-title" className="scroll-mt-16 bg-white py-20 md:py-28">
      <div className={`${CONTAINER} grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16`}>
        {/* Colonne fixe (desktop) */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <h2 id="parcours-title" className="font-display text-4xl font-bold uppercase text-navy md:text-5xl">
              Notre parcours
            </h2>
            <p className="mt-4 max-w-[26rem] font-sans text-lg leading-relaxed text-muted">
              Chaque étape de G3S, consignée comme dans la main courante que tiennent nos agents sur site.
            </p>
            <div className="mt-12 hidden lg:block">
              <ActiveYear entry={active} />
              <Progress activeIndex={activeIndex} className="mt-6 max-w-[18rem]" />
            </div>
          </div>
        </div>

        {/* Registre */}
        <div className="lg:col-span-8">
          {/* Bandeau collant (mobile) */}
          <div className="sticky top-16 z-10 -mx-5 mb-2 flex items-center justify-between gap-6 border-b border-line bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
            <span aria-hidden="true" className="font-display text-3xl font-bold tabular-nums text-navy">
              {active.shortDate ?? active.date}
            </span>
            <Progress activeIndex={activeIndex} className="w-36" />
          </div>

          <div
            aria-hidden="true"
            className="hidden grid-cols-[10rem_1fr] border-b-2 border-navy pb-3 font-sans text-sm font-semibold text-navy md:grid"
          >
            <span>Date</span>
            <span>Événement</span>
          </div>

          <ol>
            {LOGBOOK_ENTRIES.map((entry, index) => {
              const isActive = index === activeIndex;
              return (
                <li
                  key={entry.id}
                  ref={setItemRef(index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'relative grid grid-cols-1 gap-2 border-b py-9 md:grid-cols-[10rem_1fr] md:gap-0 md:py-12',
                    entry.planned ? 'border-dashed border-muted/50' : 'border-line',
                  )}
                >
                  {/* Repère orange sur l'entrée active */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -left-5 top-9 h-12 w-[3px] origin-top rounded-full bg-signal transition-transform duration-300 motion-reduce:transition-none md:-left-6 md:top-12',
                      isActive ? 'scale-y-100' : 'scale-y-0',
                    )}
                  />
                  <p className="font-display text-xl font-semibold tabular-nums text-muted md:pt-1">
                    <time>{entry.date}</time>
                  </p>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3
                        className={cn(
                          'font-display text-2xl font-bold transition-colors duration-300 md:text-3xl',
                          isActive ? 'text-navy' : 'text-navy/75',
                        )}
                      >
                        {entry.title}
                      </h3>
                      {entry.planned && (
                        <span className="rounded-full border border-signal-deep px-3 py-0.5 font-sans text-sm font-semibold text-signal-deep">
                          Prévu
                        </span>
                      )}
                    </div>
                    <p className="mt-3 max-w-[38rem] font-sans text-base leading-relaxed text-muted md:text-lg">
                      {entry.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
