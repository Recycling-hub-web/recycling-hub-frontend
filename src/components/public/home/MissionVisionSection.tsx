import Image from 'next/image';
import { LuCircleCheck, LuEye, LuTarget } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

const CARD_IMAGES = [
  '/assets/img/E-Wast-Recycler/E-Wast-Recycler-1.png',
  '/assets/img/E-Wast-Recycler/E-Wast-Recycler-5.png',
];
const CARD_ICONS = [LuTarget, LuEye];

/** What we're building: heading and big photo, then mission and vision
 * as two photo cards, on a tinted inset panel. */
const MissionVisionSection = () => {
  const {
    home: { missionVision: content, callbackIntro },
  } = useDictionary();

  return (
    <section className="px-2 md:px-3">
      <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-50 px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
                {content.heading}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                {content.body}
              </p>
              <div className="mt-8">
                <ArrowPillLink href="/about">
                  {callbackIntro.moreLink}
                </ArrowPillLink>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Image
                src="/assets/img/E-Wast-Recycler/E-Wast-Recycler-8.png"
                alt={content.imageAlt}
                fill
                sizes="(min-width: 992px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {content.cards.map((card, i) => {
              const Icon = CARD_ICONS[i] ?? LuTarget;
              return (
                <article
                  key={card.title}
                  className="grid gap-5 rounded-3xl bg-white p-6 sm:grid-cols-[1fr_9rem] md:p-7"
                >
                  <div>
                    <span className="flex size-12 items-center justify-center rounded-full bg-brand-300 text-brand-950">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-montserrat text-lg font-bold text-neutral-950">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {card.body}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {card.points.map((point) => (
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
                  </div>
                  <div className="relative hidden overflow-hidden rounded-2xl sm:block">
                    <Image
                      src={CARD_IMAGES[i] ?? CARD_IMAGES[0]!}
                      alt={card.imageAlt}
                      fill
                      sizes="9rem"
                      className="object-cover"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export { MissionVisionSection };
