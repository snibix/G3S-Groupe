import { ChevronRight } from 'lucide-react';
import { CHAPTERS, type Chapter } from './chapters';
import { activeChapterIndex, chapterOffsetY, chapterOpacity, smoothstep } from './progress';

const RANGES = CHAPTERS.map((c) => c.range);

// Points forts : réservés aux lecteurs d'écran (à l'écran, ils sont montrés par les étiquettes 3D)
function FeatureList({ features }: { features: readonly string[] }) {
  return (
    <ul className="sr-only">
      {features.map((feature) => (
        <li key={feature}>{feature}</li>
      ))}
    </ul>
  );
}

function ChapterText({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <p className="mb-3 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] sm:text-sm">
        <span style={{ color: chapter.accent }}>{chapter.number}</span>
        <span className="h-px w-8 bg-white/30" aria-hidden="true" />
        <span style={{ color: chapter.accent }}>{chapter.eyebrow}</span>
        {chapter.badge && (
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] tracking-wider text-mist/70">
            {chapter.badge}
          </span>
        )}
      </p>
      <h3 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight text-white md:text-7xl lg:text-8xl">
        {chapter.headline}
      </h3>
      <p className="mt-4 max-w-md font-sans text-base text-mist/80 md:text-lg">{chapter.body}</p>
      {chapter.features && <FeatureList features={chapter.features} />}
      <a
        href={chapter.href}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Découvrir
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </>
  );
}

// Mode animé : chapitres superposés, opacité et position liées au scroll
export function ChapterOverlay({ progress }: { progress: number }) {
  const last = CHAPTERS.length - 1;
  const active = activeChapterIndex(progress, RANGES);
  const hintOpacity = 1 - smoothstep(0, 0.04, progress);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end">
      <div
        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0b1222] via-[#0b1222]/70 to-transparent"
        aria-hidden="true"
      />
      <div className="relative grid px-6 pb-16 sm:px-10 md:px-16 md:pb-20">
        {CHAPTERS.map((chapter, index) => {
          const opacity = chapterOpacity(progress, chapter.range, index === 0, index === last);
          const isActive = index === active;
          return (
            <article
              key={chapter.id}
              inert={!isActive}
              className={`col-start-1 row-start-1 max-w-3xl will-change-transform ${
                isActive && opacity > 0.5 ? 'pointer-events-auto' : ''
              }`}
              style={{
                opacity,
                transform: `translate3d(0, ${chapterOffsetY(progress, chapter.range, index === 0, index === last)}px, 0)`,
                visibility: opacity < 0.01 ? 'hidden' : 'visible',
              }}
            >
              <ChapterText chapter={chapter} />
            </article>
          );
        })}
      </div>
      <p
        className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-[0.3em] text-mist/60"
        style={{ opacity: hintOpacity }}
        aria-hidden="true"
      >
        Scrollez pour explorer
      </p>
    </div>
  );
}
