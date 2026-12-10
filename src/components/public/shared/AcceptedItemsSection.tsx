import { LuCheck } from 'react-icons/lu';

import { BRAND } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

/** "What can I recycle?" — the pickup rules in one line, a link to the
 * Accepted Devices catalog (managed by admins, so never out of date
 * here) and a send-a-photo WhatsApp link for anything unsure. Shared by
 * the Home and About pages. */
const AcceptedItemsSection = () => {
  const {
    home: { accepted },
    nav,
  } = useDictionary();
  return (
    <section
      id="what-we-accept"
      aria-labelledby="what-we-accept-heading"
      className="bg-white px-5 py-16 md:px-8 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="what-we-accept-heading"
          className="font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl"
        >
          {accepted.headline}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-slate-600">
          {accepted.subtext}
        </p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {accepted.facts.map((fact) => (
            <li
              key={fact}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800"
            >
              <LuCheck className="size-4" aria-hidden />
              {fact}
            </li>
          ))}
        </ul>

        {/* What we accept lives in the admin-managed catalog on /devices,
            so this section points there instead of listing items. */}
        <div className="mt-8">
          <ArrowPillLink href="/devices">{nav.acceptedDevices}</ArrowPillLink>
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-brand-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-neutral-950">
              {accepted.askFirst.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {accepted.askFirst.body}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <ArrowPillLink href={BRAND.whatsapp} tone="dark">
              {accepted.askFirst.cta}
            </ArrowPillLink>
            <ArrowPillLink href="/request-pickup">
              {accepted.requestPickup}
            </ArrowPillLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export { AcceptedItemsSection };
