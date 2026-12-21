import { CONTAINER } from '@/components/shared/styles';

// Hero volontairement court : le sélecteur de secteurs doit apparaître dès l'arrivée sur la page
export function SectorsHero() {
  return (
    <section aria-labelledby="sectors-title" className="bg-navy text-white">
      <div className={`${CONTAINER} grid grid-cols-1 items-end gap-8 pb-12 pt-28 md:pb-16 md:pt-36 lg:grid-cols-12 lg:gap-12`}>
        <div className="lg:col-span-7">
          <p className="mb-5 font-sans text-base text-sky">Nos secteurs</p>
          <h1
            id="sectors-title"
            className="font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold uppercase leading-[0.92] text-balance"
          >
            Chaque site a ses risques. Nous adaptons le dispositif.
          </h1>
        </div>
        <p className="max-w-[34rem] font-sans text-lg leading-relaxed text-mist/80 lg:col-span-5 lg:pb-1">
          Un entrepôt ne se protège pas comme un hôpital. Choisissez votre type de site pour voir les risques
          que nous y traitons et le dispositif que nous mettons en place.
        </p>
      </div>
    </section>
  );
}
