import { motion } from 'framer-motion';

import { useDictionary } from '../../../hooks/useDictionary';
import { SectionHeading } from '../../ui/SectionHeading';

const ease = [0.22, 1, 0.36, 1] as const;

const WhoWeWorkWith = () => {
  const {
    about: { whoWeWorkWith },
  } = useDictionary();
  return (
    <section className="bg-neutral-50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-12 text-center">
          <SectionHeading
            eyebrow={whoWeWorkWith.eyebrow}
            headline={whoWeWorkWith.headline}
          />
        </div>

        {/* Category cards */}
        <div className="grid gap-6 sm:grid-cols-3">
          {whoWeWorkWith.categories.map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.1, ease }}
              className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
            >
              <h3 className="font-montserrat text-base font-extrabold text-neutral-950">
                {cat.label}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                {cat.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export { WhoWeWorkWith };
