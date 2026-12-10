import Image from 'next/image';
import {
  LuEye,
  LuGauge,
  LuMapPinned,
  LuShieldCheck,
  LuTarget,
  LuThumbsUp,
} from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';

const VALUE_ICONS = [LuShieldCheck, LuMapPinned, LuThumbsUp, LuGauge];

/** Vision, mission and core values: heading and photo, the vision and
 * mission as two cards, then the values as a grid — on a tinted inset
 * panel, like the home page's mission section. */
const FoundationSection = () => {
  const {
    about: { foundation },
  } = useDictionary();

  const pillars = [
    { icon: LuEye, title: foundation.visionTitle, body: foundation.vision },
    {
      icon: LuTarget,
      title: foundation.missionTitle,
      body: foundation.mission,
    },
  ];

  return (
    <section className="bg-white px-2 md:px-3">
      <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-50 px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
                {foundation.heading}
              </h2>
              <div className="mt-8 grid gap-4">
                {pillars.map(({ icon: Icon, title, body }, i) => (
                  <article
                    key={title}
                    className={`flex gap-4 rounded-3xl p-6 ${
                      i === 1 ? 'bg-brand-600 text-white' : 'bg-white'
                    }`}
                  >
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
                        i === 1
                          ? 'bg-white text-brand-700'
                          : 'bg-brand-600 text-white'
                      }`}
                    >
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-montserrat text-lg font-bold">
                        {title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          i === 1 ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {body}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image
                src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-5.png"
                alt=""
                fill
                sizes="(min-width: 992px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <h3 className="mt-16 font-montserrat text-2xl font-bold text-neutral-950 md:text-3xl">
            {foundation.valuesTitle}
          </h3>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {foundation.values.map((value, i) => {
              const Icon = VALUE_ICONS[i] ?? LuShieldCheck;
              return (
                <li key={value.title} className="rounded-3xl bg-white p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h4 className="mt-5 font-montserrat text-lg font-bold text-neutral-950">
                    {value.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {value.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export { FoundationSection };
