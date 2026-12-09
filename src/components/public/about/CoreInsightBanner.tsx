import { motion } from 'framer-motion';
import Image from 'next/image';

import { ASSETS, LOGO_SIZE } from '../../../constants/content';
import { useDictionary } from '../../../hooks/useDictionary';

const ease = [0.22, 1, 0.36, 1] as const;

const CoreInsightBanner = () => {
  const {
    about: { insight },
  } = useDictionary();
  return (
    <section className="bg-white py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-800 to-brand-600 px-8 py-12 md:px-12 md:py-16"
        >
          <div className="relative flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            {/* Left: text */}
            <div className="max-w-xl">
              <h2 className="font-montserrat text-2xl font-bold leading-snug text-white md:text-3xl">
                {insight.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/75">
                {insight.body}
              </p>
            </div>

            {/* Right: Recycling Hub white icon */}
            {/* Sized in CSS: the file is 1000×1000, which otherwise takes
                the card's width and squeezes the text. */}
            <div className="shrink-0 opacity-90 md:pr-4">
              <Image
                src={ASSETS.logo.symbolWhite}
                alt="Recycling Hub"
                width={LOGO_SIZE.symbol.width}
                height={LOGO_SIZE.symbol.height}
                sizes="160px"
                className="size-24 object-contain md:size-40"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export { CoreInsightBanner };
