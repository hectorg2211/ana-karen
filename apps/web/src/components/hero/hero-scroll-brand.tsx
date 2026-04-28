"use client";

import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import {
  HERO_BRAND_CHROME_ID,
  HERO_BRAND_RED,
} from "@/components/hero/hero-brand-tokens";
import { useHeroBrandScrollMotion } from "@/contexts/hero-brand-scroll-context";

/** Beyond this window scroll distance (px), the heading snaps its animation to “in header”; below it snaps back when near top */
const HEADING_EXPAND_BELOW_SCROLL_PX = 40;

const DEFAULT_POSTER =
  "https://images.unsplash.com/photo-1583407723467-9b2d22504831?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

const ACCENT = HERO_BRAND_RED;

/** Legible white copy on busy photography */
const HERO_COPY_SHADOW =
  "[text-shadow:0_1px_2px_rgba(0,0,0,0.55),0_8px_28px_rgba(0,0,0,0.4)]";

/** Matches `animate(..., { ease: [0.45, 0, 0.55, 1] })` on the brand heading — eases scroll-driven hero image + frame */
const heroScrollEase = cubicBezier(0.45, 0, 0.55, 1);

function getWindowScrollY(): number {
  if (typeof window === "undefined") {
    return 0;
  }
  return window.scrollY ?? document.documentElement.scrollTop;
}

export type HeroScrollBrandProps = {
  /** Full-bleed poster (replace with your asset in `public/` or Sanity URL). */
  readonly posterSrc?: string;
  /** Large word at the bottom that moves toward the top on scroll. */
  readonly brandWord?: string;
  /** Left column — main line. */
  readonly subscriptionLine?: string;
  /** Left column — sub line (after accent dot). */
  readonly freedomLine?: string;
  /** Right column — serif editorial line. */
  readonly editorialLine?: string;
};

function GridCrosses() {
  const positions = [
    "left-3 top-3",
    "left-1/2 top-3 -translate-x-1/2",
    "right-3 top-3",
    "left-3 top-1/2 -translate-y-1/2",
    "right-3 top-1/2 -translate-y-1/2",
    "bottom-3 left-3",
    "bottom-3 left-1/2 -translate-x-1/2",
    "right-3 bottom-3",
  ];
  return (
    <>
      {positions.map((pos) => (
        <span
          className={`pointer-events-none absolute z-[2] font-mono text-[10px] text-white/70 ${pos}`}
          key={pos}
        >
          +
        </span>
      ))}
    </>
  );
}

/**
 * Full-viewport cinematic hero: scroll-driven image scale + framed area (frame matches page background),
 * fixed brand heading that translates toward the nav zone via Framer Motion.
 * Pair with `<HeroBrandChrome />` fixed above (not nested here).
 */
export function HeroScrollBrand({
  posterSrc = DEFAULT_POSTER,
  brandWord = "YOUR NAME",
  subscriptionLine = "One subscription, unlimited design iterations.",
  freedomLine = "Freedom beyond the traditional project scope",
  editorialLine = "The Creative Agency—",
}: HeroScrollBrandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const brandScroll = useHeroBrandScrollMotion();

  /** 0–1 poses the fixed heading toward the navbar (eased; driven by “past top”, not hero section %) */
  const headingProgress = useMotionValue(0);
  const lastHeadingTargetRef = useRef(0);
  const headingAnimationRef = useRef<{ stop: () => void } | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  useEffect(() => {
    const initial = getWindowScrollY() > HEADING_EXPAND_BELOW_SCROLL_PX ? 1 : 0;
    headingProgress.set(initial);
    lastHeadingTargetRef.current = initial;
    brandScroll.set(initial);

    const onScroll = () => {
      const y = getWindowScrollY();
      const next = y > HEADING_EXPAND_BELOW_SCROLL_PX ? 1 : 0;
      if (lastHeadingTargetRef.current === next) {
        return;
      }
      lastHeadingTargetRef.current = next;
      headingAnimationRef.current?.stop();
      headingAnimationRef.current = animate(headingProgress, next, {
        duration: 0.58,
        ease: [0.45, 0, 0.55, 1],
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [brandScroll, headingProgress]);

  useMotionValueEvent(headingProgress, "change", (v) => {
    brandScroll.set(v);
  });

  useEffect(() => {
    return () => {
      headingAnimationRef.current?.stop();
      brandScroll.set(0);
    };
  }, [brandScroll]);

  const imageScale = useTransform(scrollYProgress, (progress) => {
    const lin = Math.min(Math.max(progress / 0.92, 0), 1);
    return 1 + (0.78 - 1) * heroScrollEase(lin);
  });
  const framePad = useTransform(scrollYProgress, (progress) => {
    const lin = Math.min(Math.max(progress, 0), 1);
    return `${heroScrollEase(lin) * 28}px`;
  });
  const brandTitleRef = useRef<HTMLHeadingElement | null>(null);
  /** Keeps the title wired into the same ResizeObserver after `motion` attaches the `<h1>` ref */
  const brandResizeObserverRef = useRef<ResizeObserver | null>(null);
  /** Pixel delta so that at progress 1 the brand’s vertical center matches the live chrome `<header>` band. */
  const brandLiftPx = useMotionValue(0);

  const fallbackLiftPx = useCallback(() => {
    if (typeof window === "undefined") {
      return 0;
    }
    /** Matches the previous ~−72vh tuning when DOM measure isn’t ready yet */
    return -Math.min(window.innerHeight * 0.72, 960);
  }, []);

  const remeasureBrandLift = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    const navEl = document.getElementById(HERO_BRAND_CHROME_ID);
    const titleEl = brandTitleRef.current;
    const p = headingProgress.get();
    const prevPx = brandLiftPx.get();

    if (!(navEl && titleEl)) {
      brandLiftPx.set(fallbackLiftPx());
      return;
    }

    const nav = navEl.getBoundingClientRect();
    const title = titleEl.getBoundingClientRect();
    const navMidY = nav.top + nav.height / 2;
    const titleMidY = title.top + title.height / 2;

    if (p < 0.05) {
      brandLiftPx.set(navMidY - titleMidY);
      return;
    }

    const titleMidRestApprox = titleMidY - p * prevPx;
    brandLiftPx.set(navMidY - titleMidRestApprox);
  }, [brandLiftPx, fallbackLiftPx, headingProgress]);

  /** `motion.*` can attach slightly late vs our first layout pass — remeasure once the node exists (+ after fonts settle). */
  const onBrandTitleRef = useCallback(
    (node: HTMLHeadingElement | null) => {
      brandTitleRef.current = node;
      if (!node) {
        return;
      }
      queueMicrotask(() => {
        brandResizeObserverRef.current?.observe(node);
        remeasureBrandLift();
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          remeasureBrandLift();
        });
      });
      if (typeof document !== "undefined" && document.fonts?.ready) {
        void document.fonts.ready.then(() => {
          remeasureBrandLift();
        });
      }
    },
    [remeasureBrandLift]
  );

  useLayoutEffect(() => {
    remeasureBrandLift();
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(remeasureBrandLift);
    });
    brandResizeObserverRef.current = ro;
    const navEl = document.getElementById(HERO_BRAND_CHROME_ID);
    if (navEl) {
      ro.observe(navEl);
    }
    const titleEl = brandTitleRef.current;
    if (titleEl) {
      ro.observe(titleEl);
    }
    window.addEventListener("resize", remeasureBrandLift);
    return () => {
      brandResizeObserverRef.current = null;
      ro.disconnect();
      window.removeEventListener("resize", remeasureBrandLift);
    };
  }, [remeasureBrandLift]);

  useEffect(() => {
    /** Cover Strict Mode double mount + late sibling paint */
    const t = window.setTimeout(() => {
      remeasureBrandLift();
    }, 0);
    return () => {
      window.clearTimeout(t);
    };
  }, [remeasureBrandLift]);

  /** Rest: pivot bottom-center (`50% 100%`). Collapsed: center origin so the mini word sits in the nav band */
  const brandTransformOrigin = useTransform(
    headingProgress,
    [0, 1],
    ["50% 100%", "50% 50%"]
  );
  const brandLift = useTransform(
    [headingProgress, brandLiftPx],
    ([p, px]) => Number(p) * Number(px)
  );
  const brandScale = useTransform(headingProgress, [0, 1], [1, 0.14]);
  const chromeFade = useTransform(headingProgress, [0, 0.22], [1, 0]);

  return (
    <section
      className="relative min-h-[200vh] w-full min-w-0 bg-background"
      id="hero-scroll-brand"
      ref={sectionRef}
    >
      <div className="sticky top-0 h-[100svh] min-h-[100dvh] w-full overflow-hidden">
        <div className="relative h-full w-full min-h-[100dvh] p-0">
          <motion.div
            className="relative flex h-full w-full items-stretch justify-center bg-background"
            style={{ padding: framePad }}
          >
            <motion.div
              className="relative h-full w-full max-w-none overflow-hidden"
              style={{ scale: imageScale }}
            >
              <div className="absolute inset-0 z-0">
                <Image
                  alt="Editorial portrait with bold color grading"
                  className="rounded-none object-cover"
                  fill
                  priority
                  sizes="100vw"
                  src={posterSrc}
                />
              </div>
              <div className="absolute inset-0 z-[1] bg-black/25" />
              <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/60 via-transparent to-black/30" />
              <GridCrosses />

              <motion.div
                className="pointer-events-none absolute inset-0 z-[3]"
                style={{ opacity: chromeFade }}
              >
                <div className="mx-auto grid h-fit w-full max-w-[min(92rem,calc(100%-1rem))] gap-y-10 px-[min(4vw,1.25rem)] pt-[calc(env(safe-area-inset-top,0px)+clamp(5.25rem,14vw,7.75rem))] pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,clamp(17rem,32vw,24rem))] md:gap-x-10 md:gap-y-0 md:pb-8 lg:gap-x-16 lg:px-10 lg:pt-[calc(env(safe-area-inset-top,0px)+clamp(5.75rem,12vw,8rem))]">
                  <div className="max-w-[min(46ch,calc(100vw-3rem))] space-y-5">
                    <p
                      className={`font-sans text-balance text-base font-semibold leading-snug tracking-tight text-white md:text-xl md:leading-snug lg:text-[1.35rem] lg:leading-[1.35] ${HERO_COPY_SHADOW}`}
                    >
                      {subscriptionLine}
                    </p>
                    <p
                      className={`flex gap-3 border-white/25 border-l-2 pt-0.5 pl-4 font-sans text-[0.8125rem] leading-relaxed tracking-wide text-white/88 md:border-l-[3px] md:pl-5 md:text-[0.9375rem] md:leading-relaxed lg:text-[0.9625rem] ${HERO_COPY_SHADOW}`}
                    >
                      <span
                        aria-hidden
                        className="mt-1 inline-block size-2 shrink-0 rounded-full md:mt-1.25 md:size-2.5"
                        style={{ backgroundColor: ACCENT }}
                      />
                      <span className="min-w-0 flex-1">{freedomLine}</span>
                    </p>
                  </div>
                  <p
                    className={`font-editorial max-w-[26ch] self-start justify-self-start text-start text-[1.25rem] text-balance leading-[1.2] font-semibold tracking-[-0.01em] text-white md:justify-self-end md:text-end md:text-[1.65rem] md:leading-snug lg:text-[1.85rem] lg:leading-snug xl:text-[2rem] xl:tracking-[-0.015em] ${HERO_COPY_SHADOW}`}
                  >
                    {editorialLine}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom-anchors the marquee; `brandLift` moves it toward the navbar on collapse */}
      {/* Above `HeroBrandChrome` (z-120) when the word animates into the header strip */}
      <div className="pointer-events-none fixed inset-0 z-[130] flex flex-col items-center justify-end px-[min(4vw,1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+clamp(4rem,11vh,6.5rem))]">
        <motion.h1
          ref={onBrandTitleRef}
          className="pointer-events-none w-[min(98vw,1400px)] max-w-[100%] text-center font-[family-name:var(--font-hero-brand)] text-[clamp(4rem,22vw,14rem)] leading-[0.85] font-normal tracking-tight uppercase"
          style={{
            transformOrigin: brandTransformOrigin,
            y: brandLift,
            scale: brandScale,
            color: ACCENT,
          }}
        >
          <span className="inline-flex items-baseline justify-center gap-1">
            {brandWord}
            <span className="translate-y-1 text-[0.35em] not-italic">®</span>
            <span
              aria-hidden
              className="inline-block size-[0.12em] translate-y-2 rounded-full align-middle"
              style={{ backgroundColor: ACCENT }}
            />
          </span>
        </motion.h1>
      </div>
    </section>
  );
}
