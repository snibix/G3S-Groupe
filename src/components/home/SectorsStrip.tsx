import Image from 'next/image';
import Link from 'next/link';
import { SECTORS } from '@/lib/secteurs-content';
import { CONTAINER } from '@/components/shared/styles';

// Mosaïque des secteurs : chaque photo renvoie vers la fiche correspondante
export function SectorsStrip() {
  return (
    <section id="secteurs" aria-labelledby="sectors-title" className="scroll-mt-20 bg-navy py-20 text-white md:py-28">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="sectors-title" className="max-w-[18ch] font-display text-4xl font-bold uppercase leading-[0.95] md:text-5xl">
            Des consignes adaptées à chaque site
          </h2>
          <Link
            href="/secteurs"
            className="self-start rounded font-sans font-semibold text-sky underline underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-signal md:self-auto"
          >
            Voir les six secteurs en détail
          </Link>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTORS.map((sector) => (
            <li key={sector.id}>
              <Link
                href={`/secteurs#${sector.id}`}
                className="group relative flex aspect-[16/10] items-end overflow-hidden rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                <Image
                  src={sector.image.src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
                <div className="relative p-5">
                  <h3 className="font-display text-2xl font-bold uppercase leading-none">{sector.name}</h3>
                  <p className="mt-1 font-sans text-sm text-mist/80">{sector.examples}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
