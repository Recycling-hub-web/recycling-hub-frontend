'use client';

import type { ReactNode } from 'react';
import { LuArrowUpRight, LuBuilding2, LuPhoneCall } from 'react-icons/lu';

import { useDictionary } from '../../../../../hooks/useDictionary';
import { FadeIn } from '../../../../ui/FadeIn';

type PickupTypeSelectorProps = {
  onSelectCallback: () => void;
  onSelectBusiness: () => void;
};

type OptionProps = {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  tone: 'brand' | 'deep';
};

/** A big clickable card: icon circle, title, description and an arrow
 * circle. The button's name stays "title + description". */
const Option = ({ icon, title, description, onClick, tone }: OptionProps) => (
  <button
    type="button"
    onClick={onClick}
    className={`group flex size-full flex-col rounded-[2rem] p-7 text-left text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 md:p-9 ${
      tone === 'brand'
        ? 'bg-brand-600 hover:bg-brand-700'
        : 'bg-brand-900 hover:bg-brand-800'
    }`}
  >
    <span className="flex w-full items-start justify-between gap-4">
      <span
        className={`flex size-14 items-center justify-center rounded-full ${
          tone === 'brand'
            ? 'bg-white text-brand-600'
            : 'bg-brand-600 text-white'
        }`}
      >
        {icon}
      </span>
      <span
        aria-hidden
        className="flex size-11 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:rotate-45 motion-reduce:transition-none"
      >
        <LuArrowUpRight className="size-5" />
      </span>
    </span>
    <span className="mt-10 block font-montserrat text-2xl font-bold md:text-3xl">
      {title}
    </span>
    <span className="mt-2 block max-w-md leading-relaxed text-white/80">
      {description}
    </span>
  </button>
);

/** Fork shown before a form, on this same page (see request-pickup.tsx):
 * a callback (phone number only — QuickPickupRequestForm, followed up by
 * staff) or a business/bulk request (the full PublicPickupRequestForm).
 * There's no individual/household option on the public site. Neither
 * card navigates away, so picking one is reversible. */
const PickupTypeSelector = ({
  onSelectCallback,
  onSelectBusiness,
}: PickupTypeSelectorProps) => {
  const {
    pickupRequest: { typeSelector: content },
  } = useDictionary();

  return (
    <section className="bg-white px-5 pb-12 md:px-8 md:pb-16">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
            {content.heading}
          </h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            {content.subheading}
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Option
              icon={<LuPhoneCall className="size-6" />}
              title={content.callback.title}
              description={content.callback.description}
              onClick={onSelectCallback}
              tone="brand"
            />
            <Option
              icon={<LuBuilding2 className="size-6" />}
              title={content.business.title}
              description={content.business.description}
              onClick={onSelectBusiness}
              tone="deep"
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export { PickupTypeSelector };
