import Link from 'next/link';
import { CONTAINER } from '@/components/shared/styles';

// Relie la veille au métier de G3S : le pôle Solutions numériques
export function DigitalPoleNote() {
  return (
    <section aria-labelledby="digital-pole-title" className="bg-mist py-16 md:py-20">
      <div className={`${CONTAINER} grid grid-cols-1 items-end gap-8 lg:grid-cols-12`}>
        <div className="lg:col-span-8">
          <h2 id="digital-pole-title" className="font-display text-3xl font-bold uppercase leading-tight text-navy md:text-4xl">
            La sécurité de vos systèmes fait aussi partie de notre métier
          </h2>
          <p className="mt-4 max-w-[40rem] font-sans text-lg leading-relaxed text-muted">
            Notre pôle Solutions numériques, mené avec JD Web Studio, protège vos systèmes d&apos;information
            et développe des plateformes web sécurisées pour piloter vos dispositifs.
          </p>
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <Link
            href="/expertises#numerique"
            className="inline-flex items-center justify-center rounded border-2 border-navy px-6 py-3 font-sans font-semibold text-navy transition-colors hover:bg-navy hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2"
          >
            Voir le pôle Solutions numériques
          </Link>
        </div>
      </div>
    </section>
  );
}
