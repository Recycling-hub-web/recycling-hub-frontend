import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

type NotFoundContentProps = {
  heading: string;
  body: string;
  homeLabel: string;
  pickupLabel: string;
  contactLabel: string;
  /** '/bm' for Malay links where the router doesn't add the locale. */
  prefix?: string;
  className?: string;
};

/** The 404 design shared by pages/404 (Pages Router) and app/not-found
 * (unmatched URLs): a giant deep-green "404", a short explanation and
 * the ways back — home, book a pickup or contact. */
const NotFoundContent = ({
  heading,
  body,
  homeLabel,
  pickupLabel,
  contactLabel,
  prefix = '',
  className = '',
}: NotFoundContentProps) => (
  <section className={`bg-white px-5 text-center md:px-8 ${className}`}>
    <div className="mx-auto max-w-3xl">
      <p
        aria-hidden
        className="font-montserrat text-[7rem] font-extrabold leading-none tracking-tight text-brand-900 sm:text-[10rem] md:text-[13rem]"
      >
        404
      </p>
      <h1 className="mt-4 font-montserrat text-3xl font-bold leading-tight text-brand-900 md:text-5xl">
        {heading}
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
        {body}
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ArrowPillLink href={prefix || '/'}>{homeLabel}</ArrowPillLink>
        <ArrowPillLink href={`${prefix}/request-pickup`} tone="dark">
          {pickupLabel}
        </ArrowPillLink>
        <ArrowPillLink href={`${prefix}/contact`} tone="dark">
          {contactLabel}
        </ArrowPillLink>
      </div>
    </div>
  </section>
);

export { NotFoundContent };
