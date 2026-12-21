import Image from 'next/image';
import ContactCTA from '@/components/ContactCTA';
import { KEY_FACTS } from '@/lib/decouvrir-content';
import { CONTAINER, GHOST_DARK_BUTTON, SIGNAL_BUTTON } from '@/components/shared/styles';

export function DiscoverHero() {
  return (
    <section aria-labelledby="discover-title" className="relative overflow-hidden bg-navy text-white">
      <div className={`${CONTAINER} relative pt-28 md:pt-36`}>
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 lg:pb-6">
            <p className="mb-6 font-sans text-base text-sky">Découvrir G3S Groupe</p>
            <h1
              id="discover-title"
              className="font-display text-[clamp(2.75rem,7vw,5.75rem)] font-bold uppercase leading-[0.92] tracking-[-0.01em] text-balance"
            >
              On veille sur le Grand Est depuis 2023
            </h1>
            <p className="mt-8 max-w-[34rem] font-sans text-lg leading-relaxed text-mist/80">
              G3S Groupe protège des sites, des personnes et des données dans toute la région.
              Nos agents sont recrutés, formés et encadrés depuis notre siège de Forbach.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ContactCTA label="Demander un audit gratuit" className={SIGNAL_BUTTON} />
              <a href="#parcours" className={GHOST_DARK_BUTTON}>
                Lire notre parcours
              </a>
            </div>
          </div>

          <figure className="relative lg:col-span-5">
            <div className="relative aspect-[16/11] overflow-hidden rounded-t-xl lg:aspect-[4/5]">
              <Image
                src="/securite-privé.jpg"
                alt="Trois agents de sécurité G3S en tenue devant l'entrée d'un immeuble de bureaux, à la tombée de la nuit"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-[55%_center]"
              />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/80 to-transparent" />
            </div>
            {/* Coordonnées du siège : clin d'œil à la boussole du logo */}
            <figcaption className="absolute bottom-4 left-4 flex items-center gap-3 rounded-md bg-navy/85 px-4 py-3 backdrop-blur-sm">
              <span aria-hidden="true" className="h-8 w-[3px] rounded-full bg-signal" />
              <span className="font-sans text-sm leading-tight">
                <span className="block font-semibold text-white">Siège de Forbach</span>
                <span className="block tabular-nums text-sky">49°11′ N, 6°54′ E</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Chiffres clés, posés comme une ligne de registre */}
      <div className="relative border-t border-white/10 bg-night">
        <dl className={`${CONTAINER} grid grid-cols-3 divide-x divide-white/10`}>
          {KEY_FACTS.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1 py-6 pl-4 first:pl-0 md:flex-row md:items-baseline md:gap-4 md:py-8 md:pl-8">
              <dt className="order-2 font-sans text-sm text-sky md:text-base">{fact.label}</dt>
              <dd className="order-1 font-display text-3xl font-bold tabular-nums text-white md:text-5xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
