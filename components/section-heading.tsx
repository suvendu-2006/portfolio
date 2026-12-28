import { MaskReveal } from "@/components/mask-reveal";
import { Reveal } from "@/components/reveal";
import { InkFill } from "@/components/ink-fill";

export function SectionHeading({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description?: string;
}) {
  return (
    <Reveal className="mb-12 max-w-3xl sm:mb-16">
      <p className="editorial-kicker mb-3.5">{index}</p>
      <h2 className="editorial-heading text-balance">
        <MaskReveal delay={0.08}>
          <InkFill>{title}</InkFill>
        </MaskReveal>
      </h2>
      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-soft sm:text-lg">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
