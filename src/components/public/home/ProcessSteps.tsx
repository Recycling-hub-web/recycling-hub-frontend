import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

/** The three pickup steps as numbered cards on the dark brand panel. */
const ProcessSteps = () => {
  const {
    nav,
    home: { landing, howItWorks },
  } = useDictionary();

  return (
    <section id="how-it-works" className="scroll-mt-24 px-2 md:px-3">
      <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-950 px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-xl font-montserrat text-3xl font-bold leading-tight text-white md:text-4xl">
              {landing.processHeading}
            </h2>
            <ArrowPillLink href="/request-pickup" tone="light">
              {nav.requestPickup}
            </ArrowPillLink>
          </div>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {howItWorks.steps.map((step) => (
              <li
                key={step.number}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8"
              >
                <span
                  className="font-montserrat text-5xl font-black text-brand-300"
                  aria-hidden
                >
                  {step.number}
                </span>
                <h3 className="mt-6 font-montserrat text-xl font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-brand-300">
                  {step.subtitle}
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-white/75">
                  {step.bullets.map((bullet) => (
                    <li key={bullet.bold} className="flex gap-3">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-300" />
                      <span>
                        <span className="font-semibold text-white">
                          {bullet.bold}
                        </span>
                        {bullet.rest}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export { ProcessSteps };
