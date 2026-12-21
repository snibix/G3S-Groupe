import { PROCESS_STEPS } from '@/lib/secteurs-content';
import { CONTAINER } from '@/components/shared/styles';

// Les étapes forment une vraie séquence : la numérotation porte l'information
export function ProcessSteps() {
  return (
    <section aria-labelledby="process-title" className="bg-white py-20 md:py-28">
      <div className={CONTAINER}>
        <h2 id="process-title" className="max-w-[22ch] font-display text-4xl font-bold uppercase leading-[0.95] text-navy md:text-5xl">
          Comment nous construisons votre dispositif
        </h2>

        <ol className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {PROCESS_STEPS.map((step, index) => (
            <li key={step.title} className="border-t-2 border-navy pt-6">
              <span aria-hidden="true" className="font-display text-5xl font-bold leading-none tabular-nums text-navy">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-navy">{step.title}</h3>
              <p className="mt-2 font-sans text-base leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
