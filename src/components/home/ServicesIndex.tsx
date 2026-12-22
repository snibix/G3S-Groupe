import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES } from '@/lib/home-content';
import { CONTAINER } from '@/components/shared/styles';

// Index des pôles : une liste éditoriale plutôt qu'une grille de cartes
export function ServicesIndex() {
  return (
    <section aria-labelledby="services-title" className="bg-mist py-20 md:py-28">
      <div className={`${CONTAINER} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id="services-title" className="font-display text-4xl font-bold uppercase leading-[0.95] text-navy md:text-5xl">
              Quatre métiers, un seul interlocuteur
            </h2>
            <p className="mt-6 max-w-[30rem] font-sans text-lg leading-relaxed text-muted">
              Agents, matériel et formation sont gérés par la même équipe : un seul contrat, un seul responsable à appeler.
            </p>
          </div>
        </div>

        <ul className="border-t-2 border-navy lg:col-span-8">
          {SERVICES.map((service) => (
            <li key={service.id} className="border-b border-navy/15">
              <Link
                href={service.href}
                className="group grid grid-cols-[64px_1fr] items-start gap-4 py-6 sm:grid-cols-[88px_1fr_auto] sm:items-center sm:gap-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-mist md:grid-cols-[132px_1fr_auto] md:gap-8"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-line">
                  <Image src={service.image.src} alt={service.image.alt} fill sizes="132px" className="object-cover" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold uppercase leading-none text-navy transition-colors group-hover:text-signal-deep md:text-3xl">
                    {service.name}
                  </h3>
                  <p className="mt-2 max-w-[46ch] font-sans text-base leading-relaxed text-muted">{service.body}</p>
                </div>
                <ArrowUpRight
                  aria-hidden="true"
                  className="hidden h-6 w-6 text-navy transition-transform sm:block group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
