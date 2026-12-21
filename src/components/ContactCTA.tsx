'use client';

import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Mail, X } from 'lucide-react';
import { ContactForm, type ContactFormProps } from '@/components/contact/ContactForm';

interface ContactCTAProps extends ContactFormProps {
  label?: string;
  // Remplace les couleurs par défaut du bouton déclencheur
  className?: string;
}

const TRIGGER_BASE =
  'inline-flex items-center justify-center gap-2 rounded border-2 px-6 py-3 font-sans font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
const TRIGGER_DEFAULT_COLORS = 'border-brand bg-brand text-white hover:bg-navy focus-visible:ring-sky';

// Bouton + fenêtre de demande de contact (envoi réel par email via Server Action)
export default function ContactCTA({ label = 'Contactez-nous', className, defaultSubject, defaultSite }: ContactCTAProps) {
  // Incrémenté à chaque ouverture : remet le formulaire à zéro
  const [session, setSession] = useState(0);

  return (
    <Dialog.Root onOpenChange={(open) => open && setSession((n) => n + 1)}>
      <Dialog.Trigger className={`${TRIGGER_BASE} ${className ?? TRIGGER_DEFAULT_COLORS}`}>{label}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[1000] bg-night/80 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Viewport className="fixed inset-0 z-[1001] flex items-start justify-center overflow-y-auto p-4 sm:items-center">
          <Dialog.Popup className="relative w-full max-w-xl overflow-hidden rounded-lg bg-white shadow-2xl transition duration-200 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <div className="border-b-4 border-signal bg-navy px-6 py-6 text-white md:px-8">
              <div className="flex items-start gap-4 pr-10">
                <Mail aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-sky" strokeWidth={1.75} />
                <div>
                  <Dialog.Title className="font-display text-2xl font-bold uppercase leading-none">
                    Écrire à G3S
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 font-sans text-sm leading-relaxed text-mist/85">
                    Décrivez votre site et votre besoin. Un responsable vous répond sous 24 h ouvrées, l’audit est gratuit.
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                aria-label="Fermer la fenêtre"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-signal"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </Dialog.Close>
            </div>
            <div className="p-6 md:p-8">
              <ContactForm key={session} defaultSubject={defaultSubject} defaultSite={defaultSite} />
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
