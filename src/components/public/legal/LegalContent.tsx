import Link from 'next/link';

import { BRAND } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';
import type { LegalBlock, LegalSection } from '../../../types/legal';
import { SupportCard } from '../shared/SupportCard';

const LegalLink = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => {
  const cls = 'font-medium text-brand-700 underline underline-offset-2';
  if (href.startsWith('mailto:') || href.startsWith('http')) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
};

const ContactBlock = () => {
  const { legal } = useDictionary();
  return (
    <p>
      {legal.contactLabels.email}{' '}
      <a
        href={`mailto:${BRAND.email}`}
        className="font-medium text-brand-700 underline underline-offset-2"
      >
        {BRAND.email}
      </a>
      <br />
      {legal.contactLabels.whatsapp} {BRAND.phone}
      <br />
      {legal.contactLabels.website} {BRAND.website}
    </p>
  );
};

const LegalBlockRenderer = ({ block }: { block: LegalBlock }) => {
  switch (block.type) {
    case 'p':
      return <p>{block.text}</p>;
    case 'p-labeled':
      return (
        <p>
          <span className="font-medium text-neutral-800">{block.label}</span> —{' '}
          {block.rest}
        </p>
      );
    case 'p-link':
      return (
        <p>
          {block.prefix}
          <LegalLink href={block.href}>{block.linkText}</LegalLink>
          {block.suffix}
        </p>
      );
    case 'ul':
      return (
        <ul className="flex list-inside list-disc flex-col gap-2 pl-1">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'ul-labeled':
      return (
        <ul className="flex list-inside list-disc flex-col gap-2 pl-1">
          {block.items.map((item) => (
            <li key={item.label}>
              <span className="font-medium text-neutral-800">{item.label}</span>{' '}
              — {item.rest}
            </li>
          ))}
        </ul>
      );
    case 'contact-block':
      return <ContactBlock />;
    default:
      return null;
  }
};

type LegalContentProps = {
  lastUpdatedLine: string;
  sections: LegalSection[];
};

/** "3. Payment" → ['03', 'Payment']; titles without a number keep it all. */
const splitTitle = (title: string, index: number): [string, string] => {
  const match = title.match(/^(\d+)\.\s*(.*)$/);
  const num = match?.[1] ?? String(index + 1);
  return [num.padStart(2, '0'), match?.[2] ?? title];
};

const sectionId = (index: number) => `section-${index + 1}`;

/** Terms / Privacy body: sticky "on this page" index and a support card
 * beside numbered section cards. */
const LegalContent = ({ lastUpdatedLine, sections }: LegalContentProps) => {
  const { legal, nav } = useDictionary();

  return (
    <section className="bg-white px-5 pb-16 md:px-8 md:pb-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[18rem_1fr] lg:gap-14">
        <aside className="flex flex-col gap-6 lg:sticky lg:top-28">
          <nav
            aria-label={legal.onThisPage}
            className="rounded-3xl bg-brand-50 p-6"
          >
            <p className="mb-4 font-montserrat text-lg font-bold text-neutral-950">
              {legal.onThisPage}
            </p>
            <ol className="flex max-h-[50vh] flex-col gap-0.5 overflow-y-auto">
              {sections.map((section, index) => {
                const [num, text] = splitTitle(section.title, index);
                return (
                  <li key={section.title}>
                    <a
                      href={`#${sectionId(index)}`}
                      className="flex gap-3 rounded-full px-3 py-2 text-sm text-slate-700 transition hover:bg-white hover:text-brand-700"
                    >
                      <span className="font-semibold text-brand-600">
                        {num}
                      </span>
                      <span>{text}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="hidden lg:block">
            <SupportCard
              title={legal.questionsTitle}
              body={legal.questionsBody}
              ctaLabel={nav.contact}
            />
          </div>
        </aside>

        <div>
          <p className="mb-6 inline-flex rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-800">
            {lastUpdatedLine}
          </p>
          <div className="flex flex-col gap-4">
            {sections.map((section, index) => {
              const [num, text] = splitTitle(section.title, index);
              return (
                <article
                  key={section.title}
                  id={sectionId(index)}
                  className="scroll-mt-32 rounded-3xl border border-slate-200 p-6 md:p-8"
                >
                  <h2 className="mb-4 flex items-center gap-4 font-montserrat text-xl font-bold leading-tight text-neutral-950 md:text-2xl">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm text-white">
                      {num}
                    </span>
                    {text}
                  </h2>
                  <div className="flex flex-col gap-3 leading-relaxed text-slate-600">
                    {section.blocks.map((block, i) => (
                      // eslint-disable-next-line react/no-array-index-key
                      <LegalBlockRenderer key={i} block={block} />
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
          <SupportCard
            title={legal.questionsTitle}
            body={legal.questionsBody}
            ctaLabel={nav.contact}
            className="mt-10 lg:hidden"
          />
        </div>
      </div>
    </section>
  );
};

export { LegalContent };
