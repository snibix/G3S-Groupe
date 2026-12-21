'use client';

import { useMemo, useState } from 'react';
import type { NewsDay } from '@/lib/news/get-news';
import { NEWS_SOURCE_IDS, NEWS_SOURCES, type NewsSourceId } from '@/lib/news/sources';
import { cn } from '@/lib/utils';
import { CONTAINER } from '@/components/shared/styles';
import { NewsEntryRow } from './NewsEntryRow';

type Filter = 'all' | NewsSourceId;

interface NewsFeedProps {
  days: NewsDay[];
  counts: Record<NewsSourceId, number>;
  failedSources: NewsSourceId[];
  total: number;
}

const FILTER_BUTTON =
  'rounded-full border px-4 py-2 font-sans text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2';

// Liens vers les sources, proposés quand le fil est vide
function SourceLinks() {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
      {NEWS_SOURCE_IDS.map((id) => (
        <li key={id}>
          <a
            href={NEWS_SOURCES[id].homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded font-sans font-semibold text-navy underline decoration-signal decoration-2 underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            {NEWS_SOURCES[id].name}
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function NewsFeed({ days, counts, failedSources, total }: NewsFeedProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const visibleDays = useMemo(() => {
    if (filter === 'all') return days;
    return days
      .map((day) => ({ ...day, entries: day.entries.filter((entry) => entry.sourceId === filter) }))
      .filter((day) => day.entries.length > 0);
  }, [days, filter]);

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Toutes les sources', count: total },
    ...NEWS_SOURCE_IDS.map((id) => ({ id, label: NEWS_SOURCES[id].name, count: counts[id] })),
  ];

  return (
    <section aria-labelledby="feed-title" className="bg-white py-12 md:py-16">
      <div className={CONTAINER}>
        <h2 id="feed-title" className="font-display text-3xl font-bold uppercase text-navy md:text-4xl">
          Le fil d&apos;actualité
        </h2>

        {failedSources.length > 0 && total > 0 && (
          <p role="status" className="mt-4 font-sans text-base text-muted">
            {failedSources.map((id) => NEWS_SOURCES[id].name).join(', ')}{' '}
            {failedSources.length > 1 ? 'sont momentanément indisponibles' : 'est momentanément indisponible'} : les autres
            sources sont à jour.
          </p>
        )}

        {total === 0 ? (
          <div className="mt-8 border-l-4 border-line bg-mist px-6 py-7">
            <p className="font-sans text-lg font-semibold text-navy">Les sources de veille ne répondent pas pour le moment.</p>
            <p className="mt-2 font-sans text-base text-muted">
              Le fil se met à jour automatiquement toutes les heures. En attendant, consultez directement les sources :
            </p>
            <SourceLinks />
          </div>
        ) : (
          <>
            <div role="group" aria-label="Filtrer par source" className="mt-6 flex flex-wrap gap-2">
              {filters.map((item) => {
                const isActive = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(item.id)}
                    disabled={item.count === 0}
                    className={cn(
                      FILTER_BUTTON,
                      isActive ? 'border-navy bg-navy text-white' : 'border-line bg-white text-navy hover:border-navy',
                      'disabled:cursor-not-allowed disabled:opacity-50',
                    )}
                  >
                    {item.label} <span className={cn('tabular-nums', isActive ? 'text-sky' : 'text-muted')}>{item.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              {visibleDays.map((day) => (
                <section key={day.key} aria-labelledby={`day-${day.key}`} className="mt-8 first:mt-4">
                  <h3
                    id={`day-${day.key}`}
                    className="sticky top-16 z-10 border-b-2 border-navy bg-white/95 py-3 font-display text-lg font-bold text-navy backdrop-blur md:top-20"
                  >
                    {day.label}
                  </h3>
                  <ul>
                    {day.entries.map((entry) => (
                      <NewsEntryRow key={entry.id} entry={entry} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
