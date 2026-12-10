import { LuHeadset } from 'react-icons/lu';

import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

type SupportCardProps = {
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref?: string;
  className?: string;
};

/** Deep-green "still have questions?" card used in page sidebars. */
const SupportCard = ({
  title,
  body,
  ctaLabel,
  ctaHref = '/contact',
  className = '',
}: SupportCardProps) => (
  <div className={`rounded-3xl bg-brand-900 p-7 text-white ${className}`}>
    <span className="flex size-12 items-center justify-center rounded-full bg-brand-600 text-white">
      <LuHeadset className="size-6" aria-hidden />
    </span>
    <h3 className="mt-5 font-montserrat text-xl font-bold">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-white/75">{body}</p>
    <div className="mt-6">
      <ArrowPillLink href={ctaHref} tone="light">
        {ctaLabel}
      </ArrowPillLink>
    </div>
  </div>
);

export { SupportCard };
