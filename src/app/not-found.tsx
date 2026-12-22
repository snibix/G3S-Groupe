import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CONTAINER, GHOST_DARK_BUTTON, SIGNAL_BUTTON } from '@/components/shared/styles';

export const metadata: Metadata = {
  title: 'Page introuvable | G3S Groupe',
  description: "La page demandée n'existe pas ou a été déplacée.",
};

// Liens rapides vers les rubriques principales du site
const QUICK_LINKS = [
  { href: '/decouvrir', label: 'Découvrir G3S' },
  { href: '/secteurs', label: 'Nos secteurs' },
  { href: '/actualites', label: 'Actualités' },
] as const;

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded border-2 px-6 py-3 font-sans font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

const LINK_FOCUS =
  'rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-navy';

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center overflow-hidden bg-navy pt-32 pb-20 text-white md:pt-40">
      {/* « 404 » décoratif en filigrane, masqué aux lecteurs d'écran */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 bottom-0 select-none font-display text-[12rem] font-bold leading-none text-white/[0.04] md:text-[22rem]"
      >
        404
      </span>

      <div className={cn(CONTAINER, 'relative')}>
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-signal/40 bg-signal/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-signal">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-signal" />
          Erreur 404
        </p>

        <h1 className="max-w-3xl font-display text-5xl font-bold uppercase leading-[0.95] md:text-7xl">
          Page introuvable
        </h1>

        <p className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-mist/80">
          Ronde effectuée&nbsp;: aucune page à cette adresse. Le lien est peut-être erroné, ou la
          page a été déplacée.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link href="/" className={cn(PRIMARY_BUTTON, SIGNAL_BUTTON)}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            Retour à l&apos;accueil
          </Link>
          <Link href="/expertises" className={GHOST_DARK_BUTTON}>
            Nos expertises
          </Link>
        </div>

        <nav aria-label="Liens utiles" className="mt-14 border-t border-white/10 pt-8">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-4 font-sans text-sm font-medium uppercase tracking-wide">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(LINK_FOCUS, 'text-sky transition-colors hover:text-white')}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="tel:0685641267"
                className={cn(LINK_FOCUS, 'inline-flex items-center gap-2 text-white transition-colors hover:text-signal')}
              >
                <Phone aria-hidden="true" className="h-4 w-4" />
                Nous appeler
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  );
}
