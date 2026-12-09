import { useDictionary } from '../../../hooks/useDictionary';
import { ArrowPillLink } from '../../ui/buttons/ArrowPillLink';

/** A one-line call-to-action band pointing businesses at the quote form. */
const QuoteBand = () => {
  const {
    home: {
      landing: { quoteBand },
    },
  } = useDictionary();

  return (
    <section className="bg-white px-5 md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[2rem] bg-brand-700 px-6 py-8 md:flex-row md:items-center md:px-10">
        <p className="font-montserrat text-2xl font-bold text-white md:text-3xl">
          {quoteBand.text}
        </p>
        <ArrowPillLink href="/request-quote" tone="light">
          {quoteBand.link}
        </ArrowPillLink>
      </div>
    </section>
  );
};

export { QuoteBand };
