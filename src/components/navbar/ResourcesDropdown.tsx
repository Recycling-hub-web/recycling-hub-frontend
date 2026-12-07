import Link from 'next/link';
import { useRouter } from 'next/router';
import type { IconType } from 'react-icons';
import { LuBookOpen, LuCircleHelp, LuNewspaper } from 'react-icons/lu';

import { useDictionary } from '../../hooks/useDictionary';
import { NavDropdown, NavMobileAccordion } from './NavDropdown';

const RESOURCE_ITEMS: {
  key: 'guides' | 'blog' | 'faq';
  href: string;
  icon: IconType;
}[] = [
  { key: 'guides', href: '/resources', icon: LuBookOpen },
  { key: 'blog', href: '/resources/blog', icon: LuNewspaper },
  { key: 'faq', href: '/faq', icon: LuCircleHelp },
];

/** Guides live at /resources itself, so only an exact match marks them —
 * /resources/blog marks Blog. */
const isCurrent = (pathname: string, href: string) =>
  href === '/resources'
    ? pathname === href || /^\/resources\/(?!blog(\/|$))/.test(pathname)
    : pathname === href || pathname.startsWith(`${href}/`);

const isResourcesPage = (pathname: string) =>
  RESOURCE_ITEMS.some(({ href }) => isCurrent(pathname, href));

const ResourceMenuLinks = ({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate: () => void;
}) => {
  const dict = useDictionary();
  const { pathname } = useRouter();
  return (
    <div className="flex flex-col gap-1">
      {RESOURCE_ITEMS.map(({ key, href, icon: Icon }) => {
        const active = isCurrent(pathname, href);
        const { title, summary } = dict.nav.resourceItems[key];
        return (
          <Link
            key={key}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 items-start gap-3 rounded-xl p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50 hover:text-brand-700'}`}
          >
            <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{title}</span>
              {!compact && (
                <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                  {summary}
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

const ResourcesDropdown = ({ light }: { light: boolean }) => {
  const { pathname } = useRouter();
  const dict = useDictionary();
  return (
    <NavDropdown
      label={dict.nav.resources}
      active={isResourcesPage(pathname)}
      light={light}
      panelWidth="w-80"
    >
      {(close) => <ResourceMenuLinks onNavigate={close} />}
    </NavDropdown>
  );
};

const ResourcesMobileAccordion = () => {
  const { pathname } = useRouter();
  const dict = useDictionary();
  return (
    <NavMobileAccordion
      label={dict.nav.resources}
      active={isResourcesPage(pathname)}
    >
      {(close) => <ResourceMenuLinks compact onNavigate={close} />}
    </NavMobileAccordion>
  );
};

export { ResourcesDropdown, ResourcesMobileAccordion };
