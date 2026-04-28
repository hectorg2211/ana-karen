import { Badge } from "@workspace/ui/components/badge";

import type { PagebuilderType } from "@/types";
import { HeroDecorations } from "@/components/grunge/hero-decorations";
import { RichText } from "../elements/rich-text";
import { SanityButtons } from "../elements/sanity-buttons";
import { SanityImage } from "../elements/sanity-image";

type HeroBlockProps = PagebuilderType<"hero">;

export function HeroBlock({
  title,
  buttons,
  badge,
  image,
  richText,
}: HeroBlockProps) {
  return (
    <section
      className="relative mt-4 overflow-visible border-foreground border-b-4 md:my-20 md:border-b-[6px]"
      id="hero"
    >
      <HeroDecorations />
      <div className="container relative mx-auto px-4 pt-8 md:px-6 md:pt-12">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="relative z-10 flex min-h-[min(60vh,32rem)] flex-col justify-center gap-6 text-center lg:col-span-6 lg:justify-start lg:text-left">
            {badge && (
              <Badge
                className="-rotate-2 self-center rounded-none border border-foreground px-3 py-1 font-editorial uppercase tracking-[0.2em] lg:self-start"
                variant="outline"
              >
                {badge}
              </Badge>
            )}
            <div className="relative space-y-6">
              <p
                aria-hidden
                className="font-graffiti pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap uppercase opacity-[0.08] contrast-125 select-none sm:-top-8 lg:left-12 lg:translate-x-0 lg:text-6xl xl:text-7xl"
              >
                {title}
              </p>
              <h1 className="-rotate-1 text-balance font-graffiti text-foreground text-[clamp(2.75rem,8vw,4.75rem)] leading-[0.92] uppercase [text-shadow:3px_3px_0_var(--muted)] sm:-rotate-[0.75deg]">
                {title}
              </h1>
              <RichText
                className="mx-auto max-w-prose font-editorial text-base leading-relaxed text-muted-foreground md:text-lg lg:mx-0"
                richText={richText}
              />
            </div>
            <SanityButtons
              buttonClassName="w-full rounded-none border-2 border-foreground sm:w-auto"
              buttons={buttons}
              className="mb-10 grid w-full gap-3 sm:w-fit sm:grid-flow-col lg:justify-start"
            />
          </div>

          {image ? (
            <div className="relative z-10 flex justify-center lg:col-span-6 lg:justify-end">
              <div className="-rotate-2 border-foreground border-x-8 border-y-8 bg-muted p-1 shadow-[8px_8px_0_0_oklch(0_0_0_/_1)] md:shadow-[12px_12px_0_0_oklch(0_0_0_/_1)] [.dark_&]:shadow-[8px_8px_0_0_oklch(0.85_0.01_85_/_0.9)]">
                <div className="h-80 w-full max-w-xl md:h-96 lg:max-h-[28rem]">
                  <SanityImage
                    className="aspect-[4/5] max-h-96 min-h-[16rem] w-full rounded-none object-cover"
                    fetchPriority="high"
                    height={800}
                    image={image}
                    loading="eager"
                    width={800}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
