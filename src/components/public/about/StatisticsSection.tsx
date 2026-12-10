import { motion } from 'framer-motion';

import { useDictionary } from '../../../hooks/useDictionary';

const ease = [0.22, 1, 0.36, 1] as const;

// Alternating green/outlined cards, in the dictionary's order.
const isFilled = (index: number) => index % 2 === 0;

const StatisticsSection = () => {
  const {
    about: { stats },
  } = useDictionary();
  return (
    <section className="bg-white px-2 py-8 md:px-3">
      <div className="mx-auto max-w-[90rem] rounded-[2rem] bg-brand-900 px-5 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-10 flex flex-col items-center text-center md:mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: 0.08, ease }}
              className="font-montserrat text-3xl font-bold leading-tight text-white md:text-4xl"
            >
              {stats.heading}
            </motion.h2>
          </div>

          {/* Stats grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.items.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.1, ease }}
                className={
                  isFilled(i)
                    ? 'rounded-3xl bg-brand-600 p-8'
                    : 'rounded-3xl border border-white/10 bg-white/5 p-8'
                }
              >
                <p
                  className={`font-montserrat text-4xl font-extrabold leading-none md:text-5xl ${isFilled(i) ? 'text-white' : 'text-brand-200'}`}
                >
                  {stat.value}
                </p>
                <p
                  className={`mt-4 text-sm leading-relaxed ${isFilled(i) ? 'text-white/90' : 'text-white/75'}`}
                >
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { StatisticsSection };
