import Link from 'next/link';
import { useRouter } from 'next/router';
import { LuArrowRight } from 'react-icons/lu';

import { SERVICE_GROUPS } from '../../constants/content';
import { useDictionary } from '../../hooks/useDictionary';
import { SERVICE_ICONS } from '../public/services/ServicesGrid';
import { NavDropdown, NavMobileAccordion } from './NavDropdown';

const ServiceMenuLinks = ({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate: () => void;
}) => {
  const dict = useDictionary();
  const { pathname } = useRouter();
  return (
    <>
      {SERVICE_GROUPS.filter(({ key }) => key === 'main').map(
        ({ key, items }) => (
          <div
            key={key}
            className={
              key === 'support' ? 'mt-2 border-t border-slate-100 pt-3' : ''
            }
          >
            <p className="px-3 pb-2 pt-1 text-xs font-semibold text-slate-500">
              {key === 'main'
                ? dict.nav.serviceGroupMain
                : dict.nav.serviceGroupSupport}
            </p>
            <div
              className={
                compact ? 'flex flex-col gap-1' : 'grid grid-cols-2 gap-1'
              }
            >
              {items.map(({ slug, icon }) => {
                const href = `/services/${slug}`;
                const active = pathname === href;
                const Icon = SERVICE_ICONS[icon];
                const { title, summary } = dict.services.cards[slug];
                return (
                  <Link
                    key={slug}
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-11 items-start gap-3 rounded-xl p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'}`}
                  >
                    <Icon
                      size={18}
                      className="mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">
                        {title}
                      </span>
                      {!compact && (
                        <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                          {summary}
                        </span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ),
      )}
      <Link
        href="/services"
        onClick={onNavigate}
        className="mt-3 flex min-h-11 items-center justify-between rounded-xl border-t border-slate-100 p-3 text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        {dict.nav.viewAllServices}
        <LuArrowRight size={16} aria-hidden="true" />
      </Link>
      <Link
        href="/solutions"
        onClick={onNavigate}
        className="flex min-h-11 items-center justify-between rounded-xl p-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        {dict.nav.whoWeHelp}
        <LuArrowRight size={16} aria-hidden="true" />
      </Link>
    </>
  );
};

const ServicesDropdown = ({ light }: { light: boolean }) => {
  const { pathname } = useRouter();
  const dict = useDictionary();
  return (
    <NavDropdown
      label={dict.nav.services}
      active={pathname.startsWith('/services')}
      light={light}
      panelWidth="w-[38rem]"
    >
      {(close) => <ServiceMenuLinks onNavigate={close} />}
    </NavDropdown>
  );
};

const ServicesMobileAccordion = () => {
  const { pathname } = useRouter();
  const dict = useDictionary();
  return (
    <NavMobileAccordion
      label={dict.nav.services}
      active={pathname.startsWith('/services')}
    >
      {(close) => <ServiceMenuLinks compact onNavigate={close} />}
    </NavMobileAccordion>
  );
};

export { ServicesDropdown, ServicesMobileAccordion };
