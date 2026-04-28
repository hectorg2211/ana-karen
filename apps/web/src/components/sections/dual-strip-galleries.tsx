"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";

export type StripGalleryImage = {
  alt: string;
  src: string;
};

/** Matches `SplitScrollGallery` copy load-in (`HeroScrollBrand`-style cascade) */
const EASE_IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1];

export type DualStripGalleriesProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  topRowImages?: StripGalleryImage[];
  bottomRowImages?: StripGalleryImage[];
  /**
   * Horizontal travel (px) when the section fully passes through the viewport.
   * Larger = stronger parallax.
   */
  travelPx?: number;
};

const DEFAULT_TOP: StripGalleryImage[] = [
  {
    alt: "Neon city street at night",
    src: "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Minimal concrete interior",
    src: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Film still warm tones",
    src: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Texture close-up",
    src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
  },
];

const DEFAULT_BOTTOM: StripGalleryImage[] = [
  {
    alt: "Studio desk from above",
    src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Architecture glass facade",
    src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Portrait light study",
    src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
  },
  {
    alt: "Forest path",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
  },
];

function duplicateForLength<T>(items: T[], times: number): T[] {
  const out: T[] = [];
  for (let t = 0; t < times; t += 1) {
    out.push(...items);
  }
  return out;
}

/** Image tile — fixed height so rows stay parallel */
function StripTile({ alt, src }: Readonly<StripGalleryImage>) {
  return (
    <figure className="relative h-[clamp(144px,min(31vw,300px),300px)] w-[clamp(120px,min(26vw,240px),240px)] shrink-0 overflow-hidden bg-muted">
      <Image
        alt={alt}
        className="object-cover"
        draggable={false}
        fill
        sizes="240px"
        src={src}
      />
    </figure>
  );
}

export function DualStripGalleries({
  eyebrow = "Motion strips",
  title = "Drift lanes",
  description =
    "Two horizontal bands move in opposite directions as this section crosses the viewport — tuned for editorial rhythm after the archive strip.",
  topRowImages = DEFAULT_TOP,
  bottomRowImages = DEFAULT_BOTTOM,
  travelPx = 220,
}: DualStripGalleriesProps) {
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
          delay: heroLoadTiming.step * cascadeStep,
          ease: EASE_IN_OUT,
        } as const);

  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    offset: ["start end", "end start"],
    target: sectionRef,
  });

  /** Top strip: translates left (↑ scroll) — negative X */
  const topX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -travelPx]
  );
  /** Bottom strip: translates right (↑ scroll) — positive X */
  const bottomX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, travelPx]
  );

  const topTrack = duplicateForLength(topRowImages, 4);
  const bottomTrack = duplicateForLength(bottomRowImages, 4);

  return (
    <section
      aria-labelledby="dual-strip-galleries-heading"
      className="bg-background py-10 md:py-14"
      ref={sectionRef}
    >
      <div className="mx-auto w-full max-w-[100vw] px-5 pb-8 md:px-8 md:pb-10">
        <div className="mx-auto max-w-3xl space-y-4 text-start">
          <motion.p
            className="font-graffiti text-foreground text-xs uppercase tracking-[0.35em]"
            initial={heroLoadInitial}
            transition={heroLoadTransition(0)}
            viewport={{ amount: 0.25, margin: "0px 0px -12% 0px", once: true }}
            whileInView={heroLoadAnimate}
          >
            {eyebrow}
          </motion.p>
          <motion.h2
            className="font-editorial font-semibold text-balance text-2xl leading-tight tracking-tight md:text-3xl"
            id="dual-strip-galleries-heading"
            initial={heroLoadInitial}
            transition={heroLoadTransition(1)}
            viewport={{ amount: 0.25, margin: "0px 0px -12% 0px", once: true }}
            whileInView={heroLoadAnimate}
          >
            {title}
          </motion.h2>
          <motion.p
            className="font-editorial text-muted-foreground text-sm leading-relaxed md:text-base"
            initial={heroLoadInitial}
            transition={heroLoadTransition(2)}
            viewport={{ amount: 0.25, margin: "0px 0px -12% 0px", once: true }}
            whileInView={heroLoadAnimate}
          >
            {description}
          </motion.p>
        </div>
      </div>

      <div className="flex w-full flex-col gap-6 md:gap-8">
        <div className="w-full overflow-hidden">
          <motion.div
            className="flex w-max shrink-0 flex-nowrap gap-3 px-5 md:gap-4 md:px-8"
            style={{ x: topX }}
          >
            {topTrack.map((img, index) => (
              <StripTile
                key={`top-${img.src}-${index.toString()}`}
                {...img}
              />
            ))}
          </motion.div>
        </div>
        <div className="w-full overflow-hidden">
          <motion.div
            className="flex w-max shrink-0 flex-nowrap gap-3 px-5 md:gap-4 md:px-8"
            style={{ x: bottomX }}
          >
            {bottomTrack.map((img, index) => (
              <StripTile
                key={`bottom-${img.src}-${index.toString()}`}
                {...img}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
