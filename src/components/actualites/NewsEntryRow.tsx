import type { NewsEntry } from '@/lib/news/get-news';
import { NEWS_SOURCES } from '@/lib/news/sources';
import { cn } from '@/lib/utils';

const KIND_LABELS = { alert: 'Alerte', advisory: 'Avis de sécurité', article: null } as const;

// Une ligne du fil : heure, source, nature, titre et extrait
export function NewsEntryRow({ entry }: { entry: NewsEntry }) {
  const kindLabel = KIND_LABELS[entry.kind];

  return (
    <li className="grid grid-cols-1 gap-1 border-b border-line py-6 md:grid-cols-[5.5rem_1fr] md:gap-0">
      <p className="font-display text-lg font-semibold tabular-nums text-muted md:pt-0.5">
        {entry.timeLabel ? <time dateTime={entry.publishedAt}>{entry.timeLabel}</time> : <span className="sr-only">Heure non précisée</span>}
      </p>

      <article>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-sm">
          <span className="font-semibold text-navy">{NEWS_SOURCES[entry.sourceId].name}</span>
          {kindLabel && (
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                entry.kind === 'alert' ? 'border-signal-deep text-signal-deep' : 'border-line text-muted',
              )}
            >
              {kindLabel}
            </span>
          )}
          {entry.updated && <span className="text-muted">Mis à jour</span>}
        </p>

        <h3 className="mt-2 max-w-[48rem] font-display text-xl font-bold leading-snug text-navy md:text-2xl">
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2"
          >
            {entry.title}
            <span className="sr-only"> (lire sur {NEWS_SOURCES[entry.sourceId].name}, nouvel onglet)</span>
          </a>
        </h3>

        {entry.excerpt && (
          <p className="mt-2 line-clamp-2 max-w-[44rem] font-sans text-base leading-relaxed text-muted">{entry.excerpt}</p>
        )}
      </article>
    </li>
  );
}
