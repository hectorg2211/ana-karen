"use client";

import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

import {
  HERO_BRAND_CHROME_ID,
  HERO_BRAND_NAV_ROW_ID,
  HERO_BRAND_RED,
} from "@/components/hero/hero-brand-tokens";
import { useHeroBrandScrollMotion } from "@/contexts/hero-brand-scroll-context";

/** Beyond this window scroll distance (px), the heading snaps its animation to “in header”; below it snaps back when near top */
const HEADING_EXPAND_BELOW_SCROLL_PX = 40;

/** Fallback hero photo — file lives at `apps/web/public/images/hero-poster.png` → URL `/images/hero-poster.png`. */
const DEFAULT_POSTER = "/images/ak.png";

/** Texture layer over the poster (`public/images/overlay.png`). */
const DEFAULT_OVERLAY = "/images/overlay.png";

const ACCENT = HERO_BRAND_RED;

/** Brown cross pattern overlay (`HeroCrossPatternOverlay`) */
const HERO_CROSS_PATTERN_COLOR = "#814C24";

/** Legible white copy on busy photography */
const HERO_COPY_SHADOW =
  "[text-shadow:0_1px_2px_rgba(0,0,0,0.55),0_8px_28px_rgba(0,0,0,0.4)]";

/** Standard ease-in-out (matches common “ease-in-out” timing) */
const EASE_IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1];

/**
 * Ease-out with a long tail so the zoom/pad don’t feel evenly “clocked” to scroll in the middle of the range.
 * (Heading motion still uses `animate` with symmetric in-out — only the image + frame use this curve.)
 */
const heroScrollEase = cubicBezier(0.16, 1, 0.3, 1);

/** Spring follows `scrollYProgress` so the hero image eases in/out of scroll with light inertia instead of 1:1 tracking */
const HERO_SCROLL_SPRING = {
  /** Snappier tracking — bump stiffness/damping together so it stays settled without jitter */
  live: { stiffness: 460, damping: 52, mass: 0.32 },
  reduced: { stiffness: 5200, damping: 120, mass: 0.12 },
} as const;

/** Parallax: left-column lines only — editorial stays put; fixed red marquee is unrelated (only `brandLift`). */
const HERO_COPY_PARALLAX_MAX_PX = {
  subscription: 68,
  freedom: 132,
} as const;

/** Cross overlay rises subtly through hero scroll — eased via `heroScrollEase`, driven by spring-smoothed section progress */
const HERO_CROSS_SCROLL_DRIFT_MAX_PX = 52;

function getWindowScrollY(): number {
  if (typeof window === "undefined") {
    return 0;
  }
  return window.scrollY ?? document.documentElement.scrollTop;
}

export type HeroScrollBrandProps = {
  /** Full-bleed poster — local file in `apps/web/public/` (e.g. `/images/hero-poster.png`) or remote URL (Sanity, etc.). */
  readonly posterSrc?: string;
  /** Optional overlay PNG over the poster image (grain / light leak). Pass `""` to disable. */
  readonly overlaySrc?: string;
  /** Large word at the bottom that moves toward the top on scroll. */
  readonly brandWord?: string;
  /** Left column — main line. */
  readonly subscriptionLine?: string;
  /** Left column — sub line (after accent dot). */
  readonly freedomLine?: string;
  /** Right column — serif editorial line. */
  readonly editorialLine?: string;
};

/** 4 rows × 4 crosses — flex rows (`justify-between`); layer scroll drift applied on parent `motion.div`. */
function HeroCrossPatternOverlay() {
  const crossClassName =
    "font-mono shrink-0 select-none text-[clamp(0.95rem,4vmin,2rem)] leading-none";

  return (
    <div
      aria-hidden
      className="pointer-events-none flex h-full w-full min-h-0 flex-col opacity-[0.72]"
      style={{ color: HERO_CROSS_PATTERN_COLOR }}
    >
      {Array.from({ length: 4 }, (_, rowIndex) => (
        <div
          className="flex min-h-0 flex-1 flex-row items-center justify-between"
          key={`hero-cross-row-${rowIndex.toString()}`}
        >
          {Array.from({ length: 4 }, (_, colIndex) => (
            <span
              className={crossClassName}
              key={`hero-cross-${(rowIndex * 4 + colIndex).toString()}`}
            >
              +
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Full-viewport cinematic hero: scroll-driven image scale + framed area (frame matches page background),
 * fixed brand heading that translates toward the nav zone via Framer Motion.
 * Pair with `<HeroBrandChrome />` fixed above (not nested here).
 */
export function HeroScrollBrand({
  posterSrc = DEFAULT_POSTER,
  overlaySrc = DEFAULT_OVERLAY,
  brandWord = "YOUR NAME",
  subscriptionLine = "Interior design and photography, stretched into production design for film.",
  freedomLine = "Every delivery is tuned to read visual, dynamic, and unmistakably cinematic on screen.",
  editorialLine = "From space and stills to the language of the frame—",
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

  const prefersReducedMotion = useReducedMotion();
  const heroScrollSpringConfig = useMemo(
    () =>
      prefersReducedMotion
        ? HERO_SCROLL_SPRING.reduced
        : HERO_SCROLL_SPRING.live,
    [prefersReducedMotion]
  );
  const smoothHeroScrollProgress = useSpring(
    scrollYProgress,
    heroScrollSpringConfig
  );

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

  const imageScale = useTransform(smoothHeroScrollProgress, (progress) => {
    const lin = Math.min(Math.max(progress / 0.92, 0), 1);
    return 1 + (0.78 - 1) * heroScrollEase(lin);
  });

  /** Same spring-smoothed progress + ease curve as poster zoom — crosses glide upward through the sticky hero */
  const crossPatternY = useTransform(smoothHeroScrollProgress, (p) =>
    prefersReducedMotion
      ? 0
      : -HERO_CROSS_SCROLL_DRIFT_MAX_PX * heroScrollEase(Math.min(Math.max(p, 0), 1))
  );

  /** Slight upward drift per line as you scroll — depth without fighting the sticky hero */
  const parallaxYSubscription = useTransform(smoothHeroScrollProgress, (p) =>
    prefersReducedMotion ? 0 : -HERO_COPY_PARALLAX_MAX_PX.subscription * p
  );
  const parallaxYFreedom = useTransform(smoothHeroScrollProgress, (p) =>
    prefersReducedMotion ? 0 : -HERO_COPY_PARALLAX_MAX_PX.freedom * p
  );

  /** Hidden at rest / first paint; fades in only after scroll through `OVERLAY_SCROLL_REVEAL`. */
  const OVERLAY_SCROLL_REVEAL = 0.18;

  const overlayOpacity = useTransform(smoothHeroScrollProgress, (progress) => {
    if (prefersReducedMotion) {
      return 1;
    }
    const t = Math.min(Math.max(progress / OVERLAY_SCROLL_REVEAL, 0), 1);
    return heroScrollEase(t);
  });

  /** Overlay texture moves upward with smoothed hero scroll (same spring band as poster zoom). */
  const overlayScrollY = useTransform(smoothHeroScrollProgress, (progress) => {
    if (prefersReducedMotion) {
      return "0%";
    }
    const lifted = Math.max(progress - OVERLAY_SCROLL_REVEAL * 0.35, 0);
    const usable = lifted / (1 - OVERLAY_SCROLL_REVEAL * 0.35);
    const lin = Math.min(Math.max(usable / 0.92, 0), 1);
    const eased = heroScrollEase(lin);
    const startPct = 34;
    const endPct = -17;
    return `${startPct + (endPct - startPct) * eased}%`;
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
    const navEl =
      document.getElementById(HERO_BRAND_NAV_ROW_ID) ??
      document.getElementById(HERO_BRAND_CHROME_ID);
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
    const navMeasureEl =
      document.getElementById(HERO_BRAND_NAV_ROW_ID) ??
      document.getElementById(HERO_BRAND_CHROME_ID);
    if (navMeasureEl) {
      ro.observe(navMeasureEl);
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
  /**
   * Fade hero copy by *section* scroll (`smoothHeroScrollProgress`), not `headingProgress`.
   * If tied to window scroll (~40px), copy vanished before hero parallax / image zoom finished—parallax looked broken.
   */
  const COPY_FADE_SCROLL_START = 0.52;
  const COPY_FADE_SCROLL_END = 0.92;
  const chromeFade = useTransform(
    smoothHeroScrollProgress,
    [0, COPY_FADE_SCROLL_START, COPY_FADE_SCROLL_END],
    [1, 1, 0]
  );
  const copyExitY = useTransform(
    smoothHeroScrollProgress,
    [0, COPY_FADE_SCROLL_START, COPY_FADE_SCROLL_END],
    [0, 0, "-9vh"]
  );

  /** Cascade: each step starts after the previous (ease-in-out on every segment) */
  const heroLoadTiming = prefersReducedMotion
    ? { duration: 0.01, step: 0 }
    : { duration: 0.88, step: 0.14 };

  /** Load-in: hidden (opacity 0) → blurred rise → full clarity at opacity 1 */
  const heroLoadInitial = prefersReducedMotion
    ? { filter: "blur(0px)", opacity: 1, y: 0 }
    : { filter: "blur(22px)", opacity: 0, y: 88 };
  const heroLoadAnimate = { filter: "blur(0px)", opacity: 1, y: 0 };

  /** Marquee shell: blur + fade — no `y` on this layer so `brandLiftPx` stays correct. Rest height comes from bottom padding below. */
  const heroBrandLoadInitial = prefersReducedMotion
    ? { filter: "blur(0px)", opacity: 1 }
    : { filter: "blur(22px)", opacity: 0 };
  const heroBrandLoadAnimate = { filter: "blur(0px)", opacity: 1 };

  /** Poster + overlays (+ grid) fade in together on first paint */
  const heroBackdropLoadInitial = prefersReducedMotion
    ? { opacity: 1 }
    : { opacity: 0 };
  const heroBackdropLoadAnimate = { opacity: 1 };
  const heroBackdropLoadTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : ({ duration: 0.72, ease: EASE_IN_OUT } as const);

  /** 0 = subscription, 1 = freedom, 2 = editorial, 3 = marquee */
  const heroLoadTransition = (cascadeStep: number) =>
    prefersReducedMotion
      ? ({ duration: 0.01 } as const)
      : ({
          duration: heroLoadTiming.duration,
          ease: EASE_IN_OUT,
          delay: heroLoadTiming.step * cascadeStep,
        } as const);

  return (
    <section
      className="relative min-h-[200vh] w-full min-w-0 bg-background"
      id="hero-scroll-brand"
      ref={sectionRef}
    >
      {/* Must stay `overflow-visible`: `overflow-hidden` clipped full-viewport overlays to the sticky
          column width; mixing visible/hidden axes forces `visible`→`auto` anyway (CSS Overflow 3).
          Horizontal bleed is suppressed by `body.overflow-x-hidden`; poster stays clipped inside the scaled layer. */}
      <div className="sticky top-0 h-[100svh] min-h-[100dvh] w-full overflow-visible bg-background">
        <div className="relative h-full w-full min-h-[100dvh] p-0">
          <motion.div className="relative flex h-full w-full items-stretch justify-center bg-background">
            {/* Poster + copy share the same motion curve but separate layers so crosses stay untransformed */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-[15] max-w-none origin-top overflow-hidden bg-background"
              style={{ scale: imageScale }}
            >
              <motion.div
                animate={heroBackdropLoadAnimate}
                className="absolute inset-0 overflow-hidden"
                initial={heroBackdropLoadInitial}
                transition={heroBackdropLoadTransition}
              >
                <div className="absolute inset-0 z-0">
                  <Image
                    alt="Editorial portrait with bold color grading"
                    className="rounded-none origin-top scale-[1.135] object-cover object-top"
                    fill
                    priority
                    sizes="100vw"
                    src={posterSrc}
                  />
                </div>
                <div className="absolute inset-0 z-[1] bg-black/12" />
                <div className="pointer-events-none absolute inset-0 z-[1] bg-linear-to-t from-black/35 via-transparent to-black/12" />
                {overlaySrc ? (
                  <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
                    <motion.div
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-[170%] w-full"
                      style={{ opacity: overlayOpacity, y: overlayScrollY }}
                    >
                      <Image
                        alt=""
                        className="object-cover object-top"
                        fill
                        sizes="100vw"
                        src={overlaySrc}
                      />
                    </motion.div>
                  </div>
                ) : null}
              </motion.div>
            </motion.div>

            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 right-0 z-[25] px-[clamp(1rem,5vw,3rem)] sm:px-8 md:px-12 will-change-transform"
              style={{ y: crossPatternY }}
            >
              <HeroCrossPatternOverlay />
            </motion.div>

            <motion.div
              className="pointer-events-none absolute inset-0 z-[40] max-w-none origin-top"
              style={{ scale: imageScale }}
            >
              <motion.div
                className="mx-auto grid h-fit w-full max-w-[min(96rem,calc(100%-0.75rem))] gap-y-14 px-[min(3vw,1rem)] pt-[calc(env(safe-area-inset-top,0px)+clamp(5.25rem,14vw,7.75rem))] pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,clamp(22rem,44vw,44rem))] md:gap-x-14 md:gap-y-0 md:pb-8 lg:gap-x-16 lg:px-8 lg:pt-[calc(env(safe-area-inset-top,0px)+clamp(5.75rem,12vw,8rem))]"
                style={{ opacity: chromeFade, y: copyExitY }}
              >
                <div className="max-w-[min(64ch,min(94vw,calc(100vw-2.5rem)))] space-y-7 md:space-y-9">
                  <motion.div style={{ y: parallaxYSubscription }}>
                    <motion.p
                      animate={heroLoadAnimate}
                      className={`font-sans text-balance font-bold leading-[1.15] tracking-[-0.02em] text-white [font-size:clamp(1.25rem,min(8vw,7.25vh),2.75rem)] md:leading-[1.1] ${HERO_COPY_SHADOW}`}
                      initial={heroLoadInitial}
                      transition={heroLoadTransition(0)}
                    >
                      {subscriptionLine}
                    </motion.p>
                  </motion.div>
                  <motion.div style={{ y: parallaxYFreedom }}>
                    <motion.p
                      animate={heroLoadAnimate}
                      className={`flex w-full flex-row flex-nowrap items-start justify-start gap-x-3 gap-y-0 pt-0.5 text-start font-sans leading-snug tracking-wide text-white [font-size:clamp(0.875rem,min(3.35vw,2.75vh),1.35rem)] md:gap-x-3.5 md:leading-relaxed ${HERO_COPY_SHADOW}`}
                      initial={heroLoadInitial}
                      transition={heroLoadTransition(1)}
                    >
                      <span
                        aria-hidden
                        className="relative top-[0.2em] inline-flex flex-none shrink-0 select-none items-center justify-center leading-none"
                      >
                        <span
                          className="box-border aspect-square size-[clamp(12px,3vmin,1.125rem)] rounded-full border-[3.5px] border-solid bg-transparent md:border-4"
                          style={{ borderColor: ACCENT }}
                        />
                      </span>
                      <span className="min-w-0 flex-1">{freedomLine}</span>
                    </motion.p>
                  </motion.div>
                </div>
                <div className="self-start justify-self-start md:justify-self-end">
                  <motion.p
                    animate={heroLoadAnimate}
                    className={`font-editorial max-w-[22ch] text-start text-balance font-semibold leading-[1.06] tracking-[-0.03em] text-white [font-size:clamp(2.25rem,min(14vw,11vh),4.5rem)] sm:max-w-[26ch] md:text-end md:leading-[1.03] lg:max-w-[30ch] lg:leading-[1.01] ${HERO_COPY_SHADOW}`}
                    initial={heroLoadInitial}
                    transition={heroLoadTransition(2)}
                  >
                    {editorialLine}
                  </motion.p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
      </div>
    </div>

      {/* Bottom-anchors the marquee; `brandLift` moves it toward the navbar on collapse */}
      {/* Above `HeroBrandChrome` (z-120) when the word animates into the header strip */}
      <motion.div
        animate={heroBrandLoadAnimate}
        className="pointer-events-none fixed inset-0 z-[130] flex flex-col items-center justify-end px-[min(1.25vw,0.65rem)] pb-[calc(env(safe-area-inset-bottom,0px)+clamp(4rem,11vh,6.75rem))]"
        initial={heroBrandLoadInitial}
        transition={heroLoadTransition(3)}
      >
        <motion.h1
          ref={onBrandTitleRef}
          className="pointer-events-none w-full max-w-[96vw] text-center font-[family-name:var(--font-hero-brand)] font-normal uppercase leading-[0.82] tracking-[-0.02em] [font-size:clamp(4.25rem,min(34vw,32vmin),30rem)]"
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
          </span>
        </motion.h1>
      </motion.div>
    </section>
  );
}
