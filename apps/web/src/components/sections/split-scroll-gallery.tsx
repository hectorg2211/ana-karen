"use client";

import { motion, useReducedMotion } from "framer-motion";

import type { SplitGalleryImage } from "@/components/sections/split-scroll-gallery-images";
import { SplitScrollGalleryImages } from "@/components/sections/split-scroll-gallery-images";

export type { SplitGalleryImage } from "@/components/sections/split-scroll-gallery-images";

/** Matches hero copy load-in (`HeroScrollBrand`) */
const EASE_IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1];

export type SplitScrollGalleryProps = {
  /** Short label above the title */
  eyebrow?: string;
  title?: string;
  /** Supporting copy on the fixed panel */
  description?: string;
  images?: SplitGalleryImage[];
};

const DEFAULT_IMAGES: SplitGalleryImage[] = [
  {
    alt: "Ocean horizon with figure",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  },
  {
    alt: "Pink abstract shapes",
    src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80",
  },
  {
    alt: "Urban architecture detail",
    src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=900&q=80",
  },
  {
    alt: "Studio workspace",
    src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80",
  },
  {
    alt: "Notebook and stationery flat lay",
    src: "https://images.unsplash.com/photo-1612367980327-7454a7276aa7?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bm90ZWJvb2t8ZW58MHx8MHx8fDA%3D",
  },
  {
    alt: "Design sketches",
    src: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=900&q=80",
  },
];

/**
 * Two-column layout (~⅓ copy, ~⅔ two-column image grid). The copy column uses
 * sticky positioning so it stays in view while the image grid scrolls with the page
 * (single document scrollbar). Images use a viewport fade-in with column stagger.
 */
export function SplitScrollGallery({
  eyebrow = "Selected work",
  title = "Branding & visual systems",
  description = "Swap this copy and the image list for Sanity when this block is wired to the CMS.",
  images = DEFAULT_IMAGES,
}: SplitScrollGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroLoadTiming = prefersReducedMotion
    ? { duration: 0.01, step: 0 }
    : { duration: 0.88, step: 0.14 };
  const heroLoadInitial = prefersReducedMotion
    ? { filter: "blur(0px)", opacity: 1, y: 0 }
    : { filter: "blur(22px)", opacity: 0, y: 88 };
  const heroLoadAnimate = { filter: "blur(0px)", opacity: 1, y: 0 };
  const heroLoadTransition = (cascadeStep: number) =>
    prefersReducedMotion
      ? ({ duration: 0.01 } as const)
      : ({
          duration: heroLoadTiming.duration,
          ease: EASE_IN_OUT,
          delay: heroLoadTiming.step * cascadeStep,
        } as const);

  return (
    <section aria-label="Featured work gallery" className="bg-background">
      <div className="flex w-full max-w-[100vw] flex-col md:flex-row md:items-start">
        <aside className="sticky top-[var(--site-sticky-top-offset)] z-10 flex shrink-0 flex-col gap-8 self-start bg-background px-5 py-8 md:flex-1 md:basis-0 md:px-8 md:py-12">
          <div className="space-y-4">
            <motion.p
              animate={heroLoadAnimate}
              className="font-graffiti text-foreground text-xs uppercase tracking-[0.35em]"
              initial={heroLoadInitial}
              transition={heroLoadTransition(0)}
            >
              {eyebrow}
            </motion.p>
            <motion.h2
              animate={heroLoadAnimate}
              className="font-editorial font-semibold text-balance text-2xl leading-tight tracking-tight md:text-3xl"
              initial={heroLoadInitial}
              transition={heroLoadTransition(1)}
            >
              {title}
            </motion.h2>
            <motion.p
              animate={heroLoadAnimate}
              className="font-editorial text-muted-foreground text-sm leading-relaxed md:text-base"
              initial={heroLoadInitial}
              transition={heroLoadTransition(2)}
            >
              {description}
            </motion.p>
          </div>
        </aside>

        <div className="min-w-0 md:flex-2 md:basis-0">
          <SplitScrollGalleryImages images={images} />
        </div>
      </div>
    </section>
  );
}
