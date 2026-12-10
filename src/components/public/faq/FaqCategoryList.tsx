import { LuPlus } from 'react-icons/lu';

type FaqCategory = {
  name: string;
  items: readonly { question: string; answer: string }[];
};

const categoryId = (index: number) => `faq-topic-${index + 1}`;

/** FAQ groups as numbered topics of open/close question cards. Native
 * <details> so every answer stays in the page (search, no-JS, crawlers). */
const FaqCategoryList = ({
  categories,
}: {
  categories: readonly FaqCategory[];
}) => (
  <div className="flex flex-col gap-14">
    {categories.map((category, catIndex) => (
      <div
        key={category.name}
        id={categoryId(catIndex)}
        className="scroll-mt-32"
      >
        <div className="mb-6 flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-600 font-montserrat text-sm font-bold text-white">
            {String(catIndex + 1).padStart(2, '0')}
          </span>
          <h2 className="font-montserrat text-2xl font-bold leading-tight text-neutral-950 md:text-3xl">
            {category.name}
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {category.items.map((item, index) => (
            <details
              key={item.question}
              open={catIndex === 0 && index === 0}
              className="group rounded-2xl border border-slate-200 bg-white transition-colors open:border-brand-100 open:bg-brand-50"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold text-neutral-900 focus-visible:outline-brand-600 group-open:text-brand-800 [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45 group-open:bg-brand-600 group-open:text-white">
                  <LuPlus className="size-4" aria-hidden />
                </span>
              </summary>
              <p className="px-6 pb-6 leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export { categoryId, FaqCategoryList };
