import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';

type MenuContent = (close: () => void) => ReactNode;

type NavDropdownProps = {
  label: string;
  /** The current page is one of this menu's pages. */
  active: boolean;
  light: boolean;
  /** Width classes for the panel, e.g. 'w-[38rem]'. */
  panelWidth: string;
  children: MenuContent;
};

/** Desktop navbar menu: opens on hover, click or ArrowDown; closes on
 * Escape (focus back to the trigger), outside click, blur or navigation. */
const NavDropdown = ({
  label,
  active,
  light,
  panelWidth,
  children,
}: NavDropdownProps) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const { pathname, locale } = useRouter();
  let triggerColor = active
    ? 'bg-white/15 text-white'
    : 'text-white/75 hover:text-white';
  if (light) {
    triggerColor = active
      ? 'bg-white text-brand-700 shadow-sm'
      : 'text-slate-600 hover:text-brand-800';
  }
  useEffect(() => {
    setOpen(false);
  }, [pathname, locale]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              wrapperRef.current?.querySelector('a')?.focus(),
            );
          }
        }}
        className={`flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 2xl:gap-1.5 2xl:px-4 ${triggerColor}`}
      >
        {label}
        <LuChevronDown
          size={14}
          aria-hidden="true"
          className={
            open ? 'rotate-180 transition-transform' : 'transition-transform'
          }
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className={`absolute left-1/2 top-full z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-2 ${panelWidth}`}
          >
            <div className="max-h-[calc(100dvh-110px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
              {children(() => setOpen(false))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

type NavMobileAccordionProps = {
  label: string;
  active: boolean;
  children: MenuContent;
};

/** The same menu inside the mobile menu, as an accordion. */
const NavMobileAccordion = ({
  label,
  active,
  children,
}: NavMobileAccordionProps) => {
  const [open, setOpen] = useState(false);
  const { pathname, locale } = useRouter();
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname, locale]);
  return (
    <div
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium ${active ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
      >
        {label}
        <LuChevronDown
          size={16}
          aria-hidden="true"
          className={
            open ? 'rotate-180 transition-transform' : 'transition-transform'
          }
        />
      </button>
      {open && (
        <div id={panelId} className="ml-3 border-l border-slate-200 pl-2">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
};

export { NavDropdown, NavMobileAccordion };
