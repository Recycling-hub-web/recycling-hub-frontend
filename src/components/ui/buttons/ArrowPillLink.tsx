import Link from 'next/link';
import type { ReactNode } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';

type ArrowPillTone = 'brand' | 'light' | 'dark';

const TONES: Record<ArrowPillTone, { pill: string; circle: string }> = {
  // Logo-green pill, white arrow circle.
  brand: {
    pill: 'bg-brand-600 text-white hover:bg-brand-700',
    circle: 'bg-white text-brand-600',
  },
  // White pill for dark or green backgrounds.
  light: {
    pill: 'bg-white text-brand-900 hover:bg-brand-50',
    circle: 'bg-brand-600 text-white',
  },
  // Deep-green pill (secondary colour).
  dark: {
    pill: 'bg-brand-900 text-white hover:bg-brand-800',
    circle: 'bg-brand-600 text-white',
  },
};

type ArrowPillLinkProps = {
  href: string;
  children: ReactNode;
  tone?: ArrowPillTone;
  className?: string;
};

/** A pill link with its arrow in a circle at the end — the landing
 * page's call-to-action style. External links open in a new tab. */
const ArrowPillLink = ({
  href,
  children,
  tone = 'brand',
  className = '',
}: ArrowPillLinkProps) => {
  const { pill, circle } = TONES[tone];
  const external = /^https?:/.test(href);
  const classes = `group inline-flex min-h-11 items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${pill} ${className}`;
  const content = (
    <>
      {children}
      <span
        aria-hidden
        className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-transform group-hover:rotate-45 motion-reduce:transition-none ${circle}`}
      >
        <LuArrowUpRight className="size-4" />
      </span>
    </>
  );
  return external ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
    >
      {content}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
};

export { ArrowPillLink };
export type { ArrowPillTone };
