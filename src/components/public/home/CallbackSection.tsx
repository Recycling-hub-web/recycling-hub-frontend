import { LuCircleCheck } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { QuickPickupRequestForm } from '../../features/pickups/components';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

/** The callback form beside a short "why us": what we do, four real
 * facts and the two headline stats, then a link to About. */
const CallbackSection = () => {
  const {
    home: { callbackIntro: intro, trustStrip },
  } = useDictionary();
  const stats = trustStrip.stats.slice(0, 2);

  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div className="lg:order-2">
          <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
            {intro.heading}
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">{intro.body}</p>
          <ul className="mt-6 grid gap-3 rounded-2xl border border-slate-200 p-5 sm:grid-cols-2">
            {intro.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-sm font-medium text-slate-800"
              >
                <LuCircleCheck
                  className="mt-0.5 size-4 shrink-0 text-brand-600"
                  aria-hidden
                />
                {point}
              </li>
            ))}
          </ul>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.value} className="rounded-2xl bg-brand-50 p-5">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-montserrat text-3xl font-extrabold text-brand-800">
                  {stat.value}
                </dd>
                <dd className="mt-1 text-sm text-slate-700">{stat.label}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <ArrowPillLink href="/about" tone="light">
              {intro.moreLink}
            </ArrowPillLink>
          </div>
        </div>
        <div className="lg:order-1">
          <QuickPickupRequestForm bare featured />
        </div>
      </div>
    </section>
  );
};

export { CallbackSection };
