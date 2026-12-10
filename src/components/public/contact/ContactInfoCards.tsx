import { FaWhatsapp } from 'react-icons/fa6';
import { LuClock, LuMail, LuMapPin } from 'react-icons/lu';

import { BRAND } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';

/** Four ways to reach us — location, WhatsApp, email and hours — as
 * cards under the Contact hero. */
const ContactInfoCards = () => {
  const {
    contact: {
      form: { sidePanel: labels },
    },
  } = useDictionary();

  const cards = [
    {
      icon: LuMapPin,
      label: labels.locationLabel,
      value: BRAND.location,
      href: BRAND.mapLink,
    },
    {
      icon: FaWhatsapp,
      label: labels.whatsappLabel,
      value: BRAND.phone,
      href: BRAND.whatsapp,
    },
    {
      icon: LuMail,
      label: labels.emailLabel,
      value: BRAND.email,
      href: `mailto:${BRAND.email}`,
    },
    { icon: LuClock, label: labels.hoursLabel, value: BRAND.businessHours },
  ];

  return (
    <section className="bg-white px-5 pb-10 md:px-8 md:pb-14">
      <ul className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ icon: Icon, label, value, href }) => {
          const inner = (
            <>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 sm:mt-4">
                <span className="block text-sm font-medium text-slate-500">
                  {label}
                </span>
                <span className="mt-1 block font-montserrat font-bold text-neutral-950">
                  {value}
                </span>
              </span>
            </>
          );
          const card =
            'flex h-full items-center gap-4 rounded-3xl border border-slate-200 bg-brand-50/60 p-5 sm:flex-col sm:items-start sm:gap-0 sm:p-6';
          return (
            <li key={label}>
              {href ? (
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={
                    href.startsWith('http') ? 'noopener noreferrer' : undefined
                  }
                  className={`${card} transition-colors hover:border-brand-600`}
                >
                  {inner}
                </a>
              ) : (
                <div className={card}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export { ContactInfoCards };
