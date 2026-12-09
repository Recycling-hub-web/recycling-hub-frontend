import { LuAsterisk } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';

/** A band of what we offer, scrolling sideways under the hero. People who
 * turn off motion get the same list, still and wrapped. Screen readers
 * get it once, as a list. */
const KeywordMarquee = () => {
  const {
    home: { marquee },
  } = useDictionary();

  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-8 pr-8 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:gap-y-2 motion-reduce:px-4"
    >
      {marquee.map((item) => (
        <li
          key={item}
          className="flex items-center gap-8 whitespace-nowrap text-base font-semibold text-brand-950 md:text-lg"
        >
          <LuAsterisk className="size-5 text-brand-800" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={marquee.join(', ')}
      className="overflow-hidden bg-brand-300 py-4 md:py-5"
    >
      <div className="flex w-max animate-marquee motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center">
        {row(false)}
        <div className="flex motion-reduce:hidden">{row(true)}</div>
      </div>
    </section>
  );
};

export { KeywordMarquee };
