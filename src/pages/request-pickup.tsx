import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';
import { LuArrowLeft, LuBuilding2, LuPhoneCall } from 'react-icons/lu';

import {
  PickupStepsPanel,
  PickupTypeSelector,
  PublicPickupRequestForm,
  QuickPickupRequestForm,
} from '../components/features/pickups/components';
import { Meta } from '../components/layout/Meta';
import { ReusableHero } from '../components/ui/hero';
import { useDictionary } from '../hooks/useDictionary';
import { PublicLayout } from '../layouts/PublicLayout';
import type { NextPageWithLayout } from '../types/next';

const RequestPickupPage: NextPageWithLayout = () => {
  const {
    pickupRequest: { hero: defaultHero, businessHero, typeSelector },
    seo,
  } = useDictionary();
  // The public site offers two paths only: a callback (phone number
  // only) or a business/bulk request (the full form). null means
  // "still on the selector".
  const [choice, setChoice] = useState<'callback' | 'business' | null>(null);

  const hero = choice === 'business' ? businessHero : defaultHero;
  const flowRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    flowRef.current?.scrollIntoView({ block: 'start' });
    flowRef.current?.focus({ preventScroll: true });
  }, [choice]);

  return (
    <>
      <Meta {...seo.requestPickup} />
      <ReusableHero
        headline={hero.headline}
        headlineAccent={hero.headlineAccent}
        description={hero.description}
      />
      <div
        ref={flowRef}
        tabIndex={-1}
        className="scroll-mt-24 bg-white focus:outline-none md:scroll-mt-28"
      >
        {choice === null && (
          <>
            <PickupTypeSelector
              onSelectCallback={() => setChoice('callback')}
              onSelectBusiness={() => setChoice('business')}
            />
            <div className="px-5 pb-16 md:px-8 md:pb-24">
              <PickupStepsPanel className="mx-auto max-w-6xl" />
            </div>
          </>
        )}
        {choice !== null && (
          <div className="mx-auto mb-8 max-w-6xl px-5 md:px-8">
            <div className="flex flex-col gap-4 rounded-[1.75rem] bg-brand-50 p-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 p-2 sm:p-0 sm:pl-2">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                  {choice === 'business' ? (
                    <LuBuilding2 className="size-5" aria-hidden />
                  ) : (
                    <LuPhoneCall className="size-5" aria-hidden />
                  )}
                </span>
                <div>
                  <p className="font-montserrat font-bold text-neutral-950">
                    {choice === 'business'
                      ? typeSelector.business.title
                      : typeSelector.callback.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChoice(null)}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-800 shadow-sm transition hover:text-brand-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <LuArrowLeft className="size-4" aria-hidden />
                {typeSelector.changeOption}
              </button>
            </div>
          </div>
        )}
        {/* Keep drafts mounted when the visitor changes request type. */}
        <div hidden={choice !== 'callback'}>
          <section className="px-5 pb-16 md:px-8 md:pb-24">
            <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-12">
              <QuickPickupRequestForm bare />
              <PickupStepsPanel layout="stack" />
            </div>
          </section>
        </div>
        <div hidden={choice !== 'business'}>
          <PublicPickupRequestForm />
        </div>
      </div>
    </>
  );
};

RequestPickupPage.getLayout = (page: ReactElement) => (
  <PublicLayout navVariant="dark" floatingContact={false}>
    {page}
  </PublicLayout>
);

export default RequestPickupPage;
