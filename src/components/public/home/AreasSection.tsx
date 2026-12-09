import { LuMapPin } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

/** The Klang Valley cities we pick up from, with a booking link. */
const AreasSection = () => {
  const {
    home: {
      landing: { area },
    },
  } = useDictionary();

  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <div>
          <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
            {area.heading}
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600">{area.sub}</p>
          <div className="mt-8">
            <ArrowPillLink href="/request-pickup">{area.cta}</ArrowPillLink>
          </div>
        </div>
        <ul className="flex flex-wrap gap-3">
          {area.cities.map((city) => (
            <li
              key={city}
              className="flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-5 py-3 font-semibold text-brand-950"
            >
              <LuMapPin className="size-4 text-brand-700" aria-hidden />
              {city}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export { AreasSection };
