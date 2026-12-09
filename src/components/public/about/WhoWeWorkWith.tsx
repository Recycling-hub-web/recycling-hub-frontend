import { motion } from 'framer-motion';
import { LuBuilding2, LuHouse, LuLandmark } from 'react-icons/lu';

import { useDictionary } from '../../../hooks/useDictionary';

const ease = [0.22, 1, 0.36, 1] as const;
const AUDIENCE_ICONS = [LuHouse, LuBuilding2, LuLandmark];

const WhoWeWorkWith = () => {
  const {
    about: { whoWeWorkWith },
  } = useDictionary();
  return (
    <section className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 font-montserrat text-3xl font-bold leading-tight text-neutral-950 md:text-4xl">
          {whoWeWorkWith.headline}
        </h2>

        {/* Category cards */}
        <div className="grid gap-6 sm:grid-cols-3">
          {whoWeWorkWith.categories.map((cat, i) => {
            const Icon = AUDIENCE_ICONS[i] ?? LuHouse;
            return (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.1, ease }}
                className="rounded-3xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand-600 md:p-8"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-600 text-white">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-montserrat text-lg font-bold text-neutral-950">
                  {cat.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  {cat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export { WhoWeWorkWith };
