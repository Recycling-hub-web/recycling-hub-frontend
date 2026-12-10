'use client';

import { LuCircleCheck } from 'react-icons/lu';

import { useDictionary } from '../../../../../hooks/useDictionary';
import { NumberBadge } from '../../../../ui/NumberBadge';

type PickupStepsPanelProps = {
  /** 'row' under the type cards; 'stack' beside the callback form. */
  layout?: 'row' | 'stack';
  className?: string;
};

/** "How it works" — the three pickup steps and the headline points,
 * on a tinted panel. */
const PickupStepsPanel = ({
  layout = 'row',
  className = '',
}: PickupStepsPanelProps) => {
  const {
    devicesPage: { howItWorks, hero },
  } = useDictionary();

  return (
    <div className={`rounded-[2rem] bg-brand-50 p-6 md:p-10 ${className}`}>
      <h2 className="font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl">
        {howItWorks.heading}
      </h2>
      <ol
        className={`mt-8 grid gap-4 ${layout === 'row' ? 'md:grid-cols-3' : ''}`}
      >
        {howItWorks.steps.map((step, index) => (
          <li key={step.title} className="flex gap-4 rounded-3xl bg-white p-5">
            <NumberBadge index={index} />
            <div>
              <h3 className="font-montserrat font-bold text-neutral-950">
                {step.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <ul className="mt-6 flex flex-wrap gap-2">
        {hero.points.map((point) => (
          <li
            key={point}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-brand-800"
          >
            <LuCircleCheck className="size-4 text-brand-600" aria-hidden />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
};

export { PickupStepsPanel };
