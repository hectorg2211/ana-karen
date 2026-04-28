import { Badge } from "@workspace/ui/components/badge";

import type { PagebuilderType } from "@/types";
import { RichText } from "../elements/rich-text";
import { SanityButtons } from "../elements/sanity-buttons";

export type CTABlockProps = PagebuilderType<"cta">;

export function CTABlock({ richText, title, eyebrow, buttons }: CTABlockProps) {
  return (
    <section className="my-6 md:my-16" id="features">
      <div className="container mx-auto px-4 md:px-8">
        <div className="border-foreground border-x-4 border-y-4 bg-muted px-5 py-16 shadow-[10px_10px_0_0_rgb(24_24_24_/_1)] md:shadow-[14px_14px_0_0_rgb(24_24_24_/_1)] [.dark_&]:border-foreground [.dark_&]:shadow-[10px_10px_0_0_oklch(0.85_0.01_85_/_0.35)]">
          <div className="mx-auto max-w-3xl space-y-8 text-center">
            {eyebrow && (
              <Badge
                className="-rotate-1 rounded-none border border-foreground px-3 py-1 font-editorial uppercase tracking-[0.2em] [.dark]:bg-muted"
                variant="outline"
              >
                {eyebrow}
              </Badge>
            )}
            <h2 className="text-balance font-editorial font-semibold text-3xl tracking-tight md:text-5xl">
              {title}
            </h2>
            <div className="text-lg text-muted-foreground">
              <RichText className="text-balance" richText={richText} />
            </div>
            <div className="flex justify-center">
              <SanityButtons
                buttonClassName="w-full sm:w-auto"
                buttons={buttons}
                className="mb-8 grid w-full gap-2 sm:w-fit sm:grid-flow-col lg:justify-start"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
