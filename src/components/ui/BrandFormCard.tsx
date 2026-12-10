import type { ReactNode } from 'react';

type BrandFormCardProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Padding of the white panel the fields sit on; '' for forms that
   * pad their own sections (the step form). */
  bodyClassName?: string;
  className?: string;
};

/** The public-form card: brand green (#2E7D32) with the title and intro
 * in white, and the fields on a white inner panel so every field, error
 * and control keeps its normal, readable colours. */
const BrandFormCard = ({
  title,
  description,
  children,
  bodyClassName = 'p-5 md:p-7',
  className = '',
}: BrandFormCardProps) => (
  <div className={`rounded-[2rem] bg-brand-600 p-2 md:p-2.5 ${className}`}>
    <div className="px-4 pb-4 pt-3 text-white md:px-5 md:pb-5 md:pt-4">
      <h2 className="font-montserrat text-xl font-bold md:text-2xl">{title}</h2>
      {description && (
        <p className="mt-1.5 text-sm leading-relaxed text-white/90">
          {description}
        </p>
      )}
    </div>
    <div className={`rounded-3xl bg-white ${bodyClassName}`}>{children}</div>
  </div>
);

export { BrandFormCard };
