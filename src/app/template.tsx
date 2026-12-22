import type { ReactNode } from 'react';

// Fondu d'entrée de chaque page, en CSS pur : le contenu est peint dès l'arrivée du HTML,
// sans attendre le JavaScript (voir l'utilitaire animate-page-enter de globals.css)
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-enter">{children}</div>;
}
