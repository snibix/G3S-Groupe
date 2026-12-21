import { NEWS_SOURCE_IDS, NEWS_SOURCES } from '@/lib/news/sources';
import { CONTAINER } from '@/components/shared/styles';

export function NewsHero({ updatedAtLabel }: { updatedAtLabel: string }) {
  return (
    <section aria-labelledby="news-title" className="bg-navy text-white">
      <div className={`${CONTAINER} grid grid-cols-1 items-end gap-10 pb-12 pt-28 md:pb-16 md:pt-36 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-7">
          <p className="mb-5 font-sans text-base text-sky">Actualités</p>
          <h1 id="news-title" className="font-display text-[clamp(2.75rem,6vw,4.75rem)] font-bold uppercase leading-[0.92]">
            Veille cybersécurité
          </h1>
          <p className="mt-6 max-w-[34rem] font-sans text-lg leading-relaxed text-mist/80">
            Les alertes officielles et l&apos;actualité des menaces informatiques, réunies chaque heure
            depuis trois sources reconnues.
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-5 border-t border-white/15 pt-6 font-sans sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <div>
            <dt className="text-sm text-sky">Dernière mise à jour</dt>
            <dd className="mt-1 text-lg font-semibold">{updatedAtLabel}</dd>
          </div>
          <div>
            <dt className="text-sm text-sky">Sources</dt>
            <dd className="mt-1">
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {NEWS_SOURCE_IDS.map((id) => (
                  <li key={id}>
                    <a
                      href={NEWS_SOURCES[id].homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded text-base font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-signal focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                    >
                      {NEWS_SOURCES[id].name}
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
