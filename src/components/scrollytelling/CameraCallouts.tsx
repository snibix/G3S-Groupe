import { CALLOUTS, type CalloutId } from './chapters';

// Direction du libellé par rapport à la pièce, pour éviter les chevauchements
const PLACEMENT: Record<CalloutId, { line: string; label: string }> = {
  optics: { line: 'left-0 top-0 w-20 rotate-[30deg] origin-top-left', label: 'left-14 top-8' },
  infrared: { line: 'left-0 bottom-0 w-16 rotate-[-30deg] origin-bottom-left', label: 'left-12 -top-12' },
  ai: { line: 'right-0 bottom-0 w-20 rotate-[30deg] origin-bottom-right', label: 'right-14 -top-14' },
};

// Étiquettes de la vue éclatée : positionnées et révélées image par image par la boucle de rendu
export function CameraCallouts() {
  return (
    <>
      {CALLOUTS.map(({ id, label }) => (
        <div
          key={id}
          data-overlay={id}
          className="absolute left-0 top-0 opacity-0 will-change-transform"
          style={{ transform: 'translate3d(-999px, -999px, 0)' }}
        >
          <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-sky-300 bg-[#0b1222]" />
          <span className={`absolute h-px bg-gradient-to-r from-sky-300 to-sky-300/40 ${PLACEMENT[id].line}`} />
          <span
            className={`absolute whitespace-nowrap rounded-full border border-white/15 bg-[#0b1222]/80 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md ${PLACEMENT[id].label}`}
          >
            {label}
          </span>
        </div>
      ))}
    </>
  );
}
