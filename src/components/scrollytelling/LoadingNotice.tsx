// Indicateur de chargement de la visite 3D, affiché aussi pendant le téléchargement du moteur
export function LoadingNotice() {
  return (
    <p
      role="status"
      className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-mist/70"
    >
      <span className="h-4 w-4 rounded-full border-2 border-white/20 border-t-sky-300 motion-safe:animate-spin" />
      Chargement de la visite 3D
    </p>
  );
}
