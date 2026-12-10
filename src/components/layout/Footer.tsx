import Image from 'next/image';
import Link from 'next/link';
import { FaLinkedinIn, FaTiktok, FaWhatsapp } from 'react-icons/fa6';
import { LuClock, LuMail, LuMapPin } from 'react-icons/lu';

import { ASSETS, BRAND, LOGO_SIZE } from '../../constants/content';
import { useDictionary } from '../../hooks/useDictionary';
import { ArrowPillLink } from '../ui/buttons/ArrowPillLink';

const InstagramIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
  </svg>
);

const SOCIALS = [
  { label: 'Instagram', href: BRAND.social.instagram, icon: <InstagramIcon /> },
  { label: 'Facebook', href: BRAND.social.facebook, icon: <FacebookIcon /> },
  { label: 'TikTok', href: BRAND.social.tiktok, icon: <FaTiktok size={15} /> },
  {
    label: 'LinkedIn',
    href: BRAND.social.linkedin,
    icon: <FaLinkedinIn size={15} />,
  },
];

/** Public footer: an inset deep-green panel — logo, contact details
 * (location, WhatsApp, email, hours) and the link columns, then a bottom
 * bar with the company line, copyright and socials. */
const Footer = () => {
  const { footer, nav, contact } = useDictionary();
  const labels = contact.form.sidePanel;

  const contacts = [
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

  const columns = [
    { heading: footer.servicesHeading, links: footer.services },
    { heading: footer.companyHeading, links: footer.company },
    { heading: footer.legalHeading, links: footer.legal },
  ];

  return (
    <footer className="px-2 pb-2 pt-6 md:px-3 md:pb-3">
      <div className="mx-auto max-w-[90rem] overflow-hidden rounded-[2rem] bg-brand-900 px-5 pt-14 text-white md:px-10 md:pt-16">
        <div className="mx-auto max-w-6xl">
          {/* Logo, tagline and the main call to action */}
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-center">
            <div>
              <Link href="/" className="inline-flex">
                <Image
                  src={ASSETS.logo.combinedWhite}
                  alt="Recycling Hub"
                  width={LOGO_SIZE.horizontal.width}
                  height={LOGO_SIZE.horizontal.height}
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
                {footer.tagline}
              </p>
            </div>
            <ArrowPillLink href="/request-pickup" tone="light">
              {nav.requestPickup}
            </ArrowPillLink>
          </div>

          <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            {/* Contact details */}
            <ul className="flex flex-col gap-4">
              {contacts.map(({ icon: Icon, label, value, href }) => {
                const inner = (
                  <>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-white/60">
                        {label}
                      </span>
                      <span className="block text-sm font-semibold">
                        {value}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel={
                          href.startsWith('http')
                            ? 'noopener noreferrer'
                            : undefined
                        }
                        className="flex items-center gap-3 transition-colors hover:text-brand-200"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            {columns.map(({ heading, links }) => (
              <div key={heading}>
                <h2 className="font-montserrat text-base font-bold">
                  {heading}
                </h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="text-sm text-white/70 transition-colors hover:text-white"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 md:flex-row md:items-center">
            <p>
              © {new Date().getFullYear()} <span>{BRAND.companyLine}</span> ·{' '}
              {footer.copyrightLine} · {BRAND.website}
            </p>
            <div className="flex items-center gap-2">
              <span className="sr-only">{footer.followUs}</span>
              {SOCIALS.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand-600"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Brand wordmark across the bottom of the card */}
        <p
          aria-hidden
          className="mt-8 select-none whitespace-nowrap border-t border-white/10 pb-4 pt-6 text-center font-montserrat text-[10.5vw] font-extrabold uppercase leading-[0.8] tracking-tight text-white/[0.08] md:mt-10 md:pb-6 md:pt-8 2xl:text-[9.5rem]"
        >
          Recycling Hub
        </p>
      </div>
    </footer>
  );
};

export { Footer };
