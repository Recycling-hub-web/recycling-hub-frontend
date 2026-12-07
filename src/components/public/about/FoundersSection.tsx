import { motion } from 'framer-motion';

import { useDictionary } from '../../../hooks/useDictionary';
import { SectionHeading } from '../../ui/SectionHeading';

const ease = [0.22, 1, 0.36, 1] as const;

/** The founders, same card style as Who We Work With. Entries marked
 * `hidden` (a founder whose name/role isn't confirmed yet) never render. */
const FoundersSection = () => {
  const {
    about: { founders },
  } = useDictionary();
  const people = founders.people.filter((person) => !person.hidden);

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-4xl px-5 md:px-8">
        <div className="mb-12 text-center">
          <SectionHeading
            eyebrow={founders.eyebrow}
            headline={founders.heading}
          />
        </div>
        <ul className="grid gap-6 sm:grid-cols-2">
          {people.map((person, i) => (
            <motion.li
              key={person.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1, ease }}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
            >
              <span
                aria-hidden
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-50 font-montserrat text-lg font-bold text-brand-700"
              >
                {person.initials}
              </span>
              <div>
                <h3 className="font-montserrat text-base font-extrabold text-neutral-950">
                  {person.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{person.role}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export { FoundersSection };
