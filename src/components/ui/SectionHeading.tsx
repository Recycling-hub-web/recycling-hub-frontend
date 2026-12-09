import { FadeIn } from './FadeIn';
import { SplitText } from './SplitText';

type SectionHeadingProps = {
  headline: string;
  subtext?: string;
  centered?: boolean;
  light?: boolean;
};

const SectionHeading = ({
  headline,
  subtext,
  centered = true,
  light = false,
}: SectionHeadingProps) => (
  <div className={centered ? 'text-center' : ''}>
    <SplitText
      text={headline}
      as="h2"
      delay={0.08}
      stagger={0.055}
      justify={centered ? 'center' : 'flex-start'}
      className={`font-montserrat text-2xl font-bold tracking-[-0.02em] md:text-3xl lg:text-4xl ${
        light ? 'text-white' : 'text-neutral-950'
      }`}
    />

    {subtext && (
      <FadeIn delay={0.35}>
        <p
          className={`mx-auto mt-4 max-w-2xl text-base leading-relaxed md:text-lg ${
            light ? 'text-white/65' : 'text-slate-600'
          }`}
        >
          {subtext}
        </p>
      </FadeIn>
    )}
  </div>
);

export { SectionHeading };
