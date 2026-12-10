type NumberBadgeProps = { index: number; className?: string };

/** A brand-green circle with a zero-padded number (01, 02 …) for
 * numbered cards and steps. */
const NumberBadge = ({ index, className = '' }: NumberBadgeProps) => (
  <span
    className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 font-montserrat text-sm font-bold text-white ${className}`}
  >
    {String(index + 1).padStart(2, '0')}
  </span>
);

export { NumberBadge };
