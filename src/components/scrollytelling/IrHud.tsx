// Incrustation de la vue infrarouge (image de la caméra) et voile noir de transition.
// Visibilité, horloge et cadre de détection sont pilotés image par image par la boucle de rendu.

const CORNER = 'absolute h-10 w-10 border-white/70';

export function IrHud() {
  return (
    <>
      <div data-overlay="ir-hud" className="absolute inset-0 opacity-0">
        <span className={`${CORNER} left-6 top-6 border-l-2 border-t-2`} />
        <span className={`${CORNER} right-6 top-6 border-r-2 border-t-2`} />
        <span className={`${CORNER} bottom-6 left-6 border-b-2 border-l-2`} />
        <span className={`${CORNER} bottom-6 right-6 border-b-2 border-r-2`} />
        <p className="absolute left-10 top-10 flex items-center gap-3 font-mono text-sm font-semibold uppercase tracking-[0.25em] text-white/90">
          CAM 01 · IR · REC
          <span className="h-2.5 w-2.5 rounded-full bg-red-500 motion-safe:animate-pulse" />
        </p>
        <p data-overlay="ir-clock" className="absolute right-10 top-10 font-mono text-sm tracking-[0.25em] text-white/90">
          02:14:37
        </p>
      </div>
      <div
        data-overlay="detection"
        className="absolute left-0 top-0 opacity-0 will-change-transform"
        style={{ transform: 'translate3d(-999px, -999px, 0)' }}
      >
        <div className="absolute -left-12 -top-24 h-48 w-24 border-2 border-emerald-300">
          <span className="absolute -top-7 left-0 whitespace-nowrap bg-emerald-300 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b1222]">
            Personne détectée
          </span>
        </div>
      </div>
      <div data-overlay="blackout" className="absolute inset-0 bg-black opacity-0" />
    </>
  );
}
