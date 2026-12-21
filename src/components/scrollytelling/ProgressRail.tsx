import type { CSSProperties } from 'react';
import { CHAPTERS } from './chapters';
import { clamp01 } from './progress';

interface ProgressRailProps {
  progress: number;
  onSelect: (index: number) => void;
}

// Barre de progression fine : un segment par chapitre, cliquable
export function ProgressRail({ progress, onSelect }: ProgressRailProps) {
  const count = CHAPTERS.length;

  return (
    <nav
      aria-label="Chapitres de la visite 3D"
      className="absolute z-20 flex gap-2 max-md:inset-x-6 max-md:top-6 md:right-8 md:top-1/2 md:-translate-y-1/2 md:flex-col"
    >
      {CHAPTERS.map((chapter, index) => {
        const fill = clamp01(progress * count - index);
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onSelect(index)}
            aria-label={`Aller au chapitre ${chapter.number} : ${chapter.eyebrow}`}
            className="group relative flex-1 cursor-pointer py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:px-2 md:py-0"
          >
            <span className="block overflow-hidden rounded-full bg-white/15 max-md:h-0.5 md:h-12 md:w-0.5">
              {/* Remplissage horizontal sur mobile, vertical sur desktop */}
              <span
                className="block h-full w-full origin-left scale-x-(--fill) rounded-full md:origin-top md:scale-x-100 md:scale-y-(--fill)"
                style={{ backgroundColor: chapter.accent, '--fill': fill } as CSSProperties}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
