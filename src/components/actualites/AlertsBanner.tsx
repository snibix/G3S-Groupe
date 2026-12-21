import type { NewsEntry } from '@/lib/news/get-news';
import { CONTAINER } from '@/components/shared/styles';

// Bandeau des alertes CERT-FR : n'apparaît que s'il y en a
export function AlertsBanner({ alerts }: { alerts: NewsEntry[] }) {
  if (alerts.length === 0) return null;

  return (
    <section aria-labelledby="alerts-title" className="bg-white pt-12 md:pt-16">
      <div className={CONTAINER}>
        <div className="grid grid-cols-1 gap-6 border-l-4 border-signal bg-mist px-5 py-7 md:px-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <h2 id="alerts-title" className="font-display text-2xl font-bold uppercase leading-tight text-navy md:text-3xl">
              Alertes récentes du <span className="whitespace-nowrap">CERT-FR</span>
            </h2>
            <p className="mt-3 font-sans text-base leading-relaxed text-muted">
              Le CERT-FR publie une alerte lorsqu&apos;une menace demande une action rapide.
              Vérifiez si vos systèmes sont concernés.
            </p>
          </div>

          <ul className="divide-y divide-line lg:col-span-8">
            {alerts.map((alert) => (
              <li key={alert.id} className="py-4 first:pt-0 last:pb-0">
                <a
                  href={alert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-mist"
                >
                  <span className="block font-display text-xl font-bold leading-snug text-navy group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">
                    {alert.title}
                  </span>
                  <span className="mt-1 block font-sans text-sm text-muted">
                    Publiée le {alert.dateLabel}
                    {alert.updated && ' et mise à jour depuis'}
                  </span>
                  <span className="sr-only"> (lire sur le site du CERT-FR, nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
