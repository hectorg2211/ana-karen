"use client";

import { cn } from "@workspace/ui/lib/utils";
import type { MotionValue } from "framer-motion";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { ACCENT_CURSOR_DOT_PX } from "@/components/accent-cursor";
import { HERO_BRAND_RED } from "@/components/hero/hero-brand-tokens";

/** Big visit disk (matches animation end size) */
const VISIT_DISK_PX = 88;
/** Final fill: cream at lower opacity (see opaque red → this morph) */
const VISIT_DISK_CREAM = "rgba(245, 230, 212, 0.52)";
const VISIT_MORPH_SECONDS = 1.45;

export type PosterArchiveSlide = {
  /** Short caption for AT (avoid literal “image”) */
  alt: string;
  src: string;
  /** Target route or absolute URL — card behaves as primary link */
  href: string;
};

export type PosterArchiveHorizontalProps = {
  /** Above the strip — default matches poster-archive editorial label */
  title?: string;
  dateRange?: string;
  /** Bottom-left mark (e.g. studio name) */
  watermark?: string;
  slides?: PosterArchiveSlide[];
  /** Visible strip (px) of each underlying card when stacked (default `28` ≈ 2× a tight sliver) */
  overlapSliverPx?: number;
  /**
   * Vertical scroll distance (px) for spread → CD stack (not pan). Larger =
   * stacking takes more wheel before horizontal pan.
   */
  stackScrollPx?: number;
  /** Margin before overlap begins (spread phase); keep `0` for no gap between tiles */
  spreadGapPx?: number;
};

const DEFAULT_SLIDES: PosterArchiveSlide[] = [
  {
    alt: "Crimson festival poster with bold serif title",
    src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=720&q=80",
    href: "/work/crimson-festival-mock",
  },
  {
    alt: "Teal collage with fragmented typography",
    src: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=720&q=80",
    href: "/work/teal-collage-mock",
  },
  {
    alt: "Vintage magazine cover with ornate border",
    src: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=720&q=80",
    href: "/work/vintage-magazine-mock",
  },
  {
    alt: "Muted forest scene with serif overlay",
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=720&q=80",
    href: "/work/forest-mock",
  },
  {
    alt: "Vintage magazine cover with ornate border",
    src: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=720&q=80",
    href: "/work/vintage-magazine-mock",
  },
  {
    alt: "Muted forest scene with serif overlay",
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=720&q=80",
    href: "/work/forest-mock",
  },

];

/** Default vertical scroll devoted to stacking (spread → CD overlap). */
const DEFAULT_STACK_SCROLL_PX = 1180;
/** Upper cap on square edge (px) for ~⅔ viewport (`2×` prior 520) on very tall displays */
const TILE_MAX_PX = 1040;

/** Matches track left inset — **2×** `ps-28`/`ps-44` (112 / 176 px) for width / pan math */
function horizontalPaddingPx(): number {
  if (typeof window === "undefined") {
    return 352;
  }
  return window.innerWidth >= 768 ? 352 : 224;
}

/** `-rect.top / (offsetHeight − innerHeight)` tracks scroll-through of the spacer; matches total scroll tunnel (stack + pan) when height = sticky + extras. */
function clampSectionThroughProgress(sectionEl: HTMLElement | null): number {
  if (!sectionEl || typeof window === "undefined") {
    return 0;
  }
  const innerH = window.innerHeight;
  const rangePx = Math.max(1, sectionEl.offsetHeight - innerH);
  const rect = sectionEl.getBoundingClientRect();
  return Math.min(1, Math.max(0, -rect.top / rangePx));
}

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

function externalLinkProps(href: string) {
  if (isExternalHref(href)) {
    return { rel: "noopener noreferrer" as const, target: "_blank" as const };
  }
  return {};
}

type VisitPosterDiskMorphProps = {
  /** Stable motion values — AnimatePresence exit keeps the node from receiving new React props; MVs still drive DOM position. */
  readonly x: MotionValue<number>;
  readonly y: MotionValue<number>;
};

const VISIT_DISK_EASE = [0.2, 0.94, 0.32, 0.98] as const;

const visitLabelVariants = {
  initial: {
    opacity: 0,
  },
  entering: {
    opacity: 1,
    transition: {
      delay: VISIT_MORPH_SECONDS * 0.62,
      duration: VISIT_MORPH_SECONDS * 0.42,
      ease: VISIT_DISK_EASE,
    },
  },
  exiting: {
    opacity: 0,
    transition: {
      duration: 0.22,
      ease: VISIT_DISK_EASE,
    },
  },
};

function VisitPosterDiskMorph({ x, y }: VisitPosterDiskMorphProps) {
  /** Same diameter ratio as accent dot → morph reads as dot ↔ pill */
  const initialScale = ACCENT_CURSOR_DOT_PX / VISIT_DISK_PX;

  return (
    <motion.div
      animate={{
        backgroundColor: [HERO_BRAND_RED, VISIT_DISK_CREAM],
        scale: [initialScale, 1],
      }}
      aria-hidden
      className="-translate-x-1/2 -translate-y-1/2 pointer-events-none fixed z-45000 flex items-center justify-center rounded-full backdrop-blur-xl"
      exit={{
        backgroundColor: HERO_BRAND_RED,
        scale: initialScale,
      }}
      initial={{
        backgroundColor: HERO_BRAND_RED,
        opacity: 1,
        scale: initialScale,
      }}
      role="presentation"
      style={{
        height: VISIT_DISK_PX,
        left: x,
        top: y,
        width: VISIT_DISK_PX,
      }}
      transition={{
        duration: VISIT_MORPH_SECONDS,
        ease: VISIT_DISK_EASE,
      }}
    >
      <motion.span
        animate="entering"
        className="font-graffiti text-foreground/90 text-[11px] uppercase tracking-[0.22em]"
        exit="exiting"
        initial="initial"
        variants={visitLabelVariants}
      >
        Visit
      </motion.span>
    </motion.div>
  );
}

/**
 * Vertical scroll: first segment compresses tiles from a right-aligned spread
 * into a CD stack; second segment pans the stack horizontally. Square edge
 * ≈ two thirds of the window height (clamped).
 */
export function PosterArchiveHorizontal({
  title = "poster design archive",
  dateRange = "APR. 2019–2024",
  watermark = "TRASVINA STUDIO",
  slides = DEFAULT_SLIDES,
  overlapSliverPx = 28,
  stackScrollPx = DEFAULT_STACK_SCROLL_PX,
  spreadGapPx = 0,
}: PosterArchiveHorizontalProps) {
  const reduceMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  /** Sticky viewport block — drives section height (`stickyH + scrollExtraPx`) */
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [stickyBlockHpx, setStickyBlockHpx] = useState(0);
  const [tilePx, setTilePx] = useState(480);
  /** `null` until first `ResizeObserver` so we do not treat width 0 as infinite pan */
  const [viewportInnerW, setViewportInnerW] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    setMounted(true);
    setCoarsePointer(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const useCustomHoverCursor =
    mounted && !(reduceMotion ?? false) && !coarsePointer;

  const visitPointerX = useMotionValue(0);
  const visitPointerY = useMotionValue(0);
  const [hoveredArchiveIndex, setHoveredArchiveIndex] = useState<number | null>(
    null
  );
  const [visitLayerMounted, setVisitLayerMounted] = useState(false);
  const [visitExitRunning, setVisitExitRunning] = useState(false);
  const visitMountedRef = useRef(false);
  visitMountedRef.current = visitLayerMounted;

  const lockNativeVisitCursor =
    useCustomHoverCursor &&
    (hoveredArchiveIndex !== null || visitExitRunning);

  const n = slides.length;

  /** Fully stacked row width ≈ pad + tile + (n-1)*sliver */
  const stackedTrackWidthPx = useMemo(() => {
    const pad = horizontalPaddingPx();
    if (n < 1) {
      return pad;
    }
    return pad + tilePx + Math.max(0, n - 1) * overlapSliverPx;
  }, [n, tilePx, overlapSliverPx]);

  const maxPanPx =
    viewportInnerW != null && viewportInnerW > 0
      ? Math.max(0, Math.round(stackedTrackWidthPx - viewportInnerW))
      : 0;

  const scrollExtraPx = stackScrollPx + maxPanPx;
  /** Progress along section when stacking finishes (remainder = horizontal pan) */
  const stackEndProgress = Math.min(
    1,
    stackScrollPx / Math.max(scrollExtraPx, 1)
  );

  const updateTileAndViewport = useCallback(() => {
    const viewport = viewportRef.current;
    if (!(viewport && trackRef.current)) {
      return;
    }
    const innerW = viewport.clientWidth;
    setViewportInnerW(innerW);

    const windowH =
      typeof window !== "undefined"
        ? Math.round(window.visualViewport?.height ?? window.innerHeight)
        : 800;
    const twoThirdsScreen = Math.round((windowH * 2) / 3);
    const nextTile = Math.min(
      twoThirdsScreen,
      TILE_MAX_PX,
      Math.max(120, Math.floor(innerW * 0.92))
    );
    setTilePx(nextTile);
  }, []);

  useLayoutEffect(() => {
    updateTileAndViewport();
    const viewport = viewportRef.current;
    const ro = viewport
      ? new ResizeObserver(() => {
          updateTileAndViewport();
        })
      : null;
    ro?.observe(viewport as Element);
    window.addEventListener("resize", updateTileAndViewport);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateTileAndViewport);
    };
  }, [updateTileAndViewport]);

  useLayoutEffect(() => {
    const stickyEl = stickyRef.current;
    if (!stickyEl) {
      return;
    }
    const observe = () => {
      setStickyBlockHpx(Math.round(stickyEl.offsetHeight));
    };
    observe();
    const ro = new ResizeObserver(observe);
    ro.observe(stickyEl);
    return () => ro.disconnect();
  }, []);

  const { scrollY } = useScroll();

  /**
   * Tied to how far the spacer has scrolled (not Framer target progress), so
   * `Δscroll ≡ stackScrollPx + maxPanPx` when `outerHeight − innerHeight ≡ scrollExtraPx`.
   */
  const boundedSectionProgress = useTransform(scrollY, () =>
    clampSectionThroughProgress(sectionRef.current)
  );

  /** Stacking completes at bounded progress === `stackEndProgress`; clamp keeps full stack during pan */
  const stackT = useTransform(
    boundedSectionProgress,
    [0, stackEndProgress],
    [0, 1],
    {
      clamp: true,
    }
  );

  /**
   * Horizontal pan may only begin after `stackT` reaches 1 (all tiles stacked).
   * When `maxPanPx === 0`, map the whole scroll range to `x === 0` (no degenerate `[1,1]` span).
   */
  const panX = useTransform(
    boundedSectionProgress,
    [maxPanPx > 0 ? stackEndProgress : 0, 1],
    [0, maxPanPx > 0 ? -maxPanPx : 0],
    { clamp: true }
  );

  const marginAfterFirstStart = spreadGapPx;
  const marginAfterFirstEnd = -(tilePx - overlapSliverPx);
  const marginStack = useTransform(
    stackT,
    [0, 1],
    [marginAfterFirstStart, marginAfterFirstEnd]
  );

  /** Outer height measured so `(section.offsetHeight − innerHeight) ≈ scrollExtraPx` → progress aligns with pixels */
  const scrollTunnelHeightStyle =
    stickyBlockHpx > 0
      ? `${stickyBlockHpx + scrollExtraPx}px`
      : `calc((100vh - var(--site-sticky-top-offset)) + ${scrollExtraPx}px)`;

  useEffect(() => {
    function clearHoverOnWindowBlur() {
      setHoveredArchiveIndex(null);
      if (visitMountedRef.current) {
        setVisitExitRunning(true);
      }
      setVisitLayerMounted(false);
    }
    window.addEventListener("blur", clearHoverOnWindowBlur);
    return () => {
      window.removeEventListener("blur", clearHoverOnWindowBlur);
    };
  }, []);

  useEffect(
    () => () =>
      document.documentElement.removeAttribute("data-poster-visit-hover"),
    []
  );

  /** While the visit disk morph is overlaid / exiting, accent dot stays hidden via `data-poster-visit-hover`; set on hover, cleared after exit animation. */
  useLayoutEffect(() => {
    if (!(mounted && useCustomHoverCursor)) {
      return;
    }
    if (visitLayerMounted) {
      document.documentElement.setAttribute("data-poster-visit-hover", "on");
    }
  }, [mounted, useCustomHoverCursor, visitLayerMounted]);

  /**
   * Link `mousemove` stops after leave, so without this the morph stays frozen over the poster
   * while the exit tween runs — follow real pointer whenever the overlay is mounted or exiting.
   */
  useLayoutEffect(() => {
    if (!(mounted && useCustomHoverCursor)) {
      return;
    }
    if (!(visitLayerMounted || visitExitRunning)) {
      return;
    }

    function onPointerMove(ev: PointerEvent) {
      visitPointerX.set(ev.clientX);
      visitPointerY.set(ev.clientY);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [mounted, useCustomHoverCursor, visitExitRunning, visitLayerMounted]);

  const portalCursor =
    mounted &&
    typeof document !== "undefined" &&
    useCustomHoverCursor &&
    createPortal(
      <AnimatePresence
        mode="sync"
        onExitComplete={() => {
          setVisitExitRunning(false);
          document.documentElement.removeAttribute("data-poster-visit-hover");
        }}
      >
        {visitLayerMounted ? (
          <VisitPosterDiskMorph
            key="poster-visit-morph"
            x={visitPointerX}
            y={visitPointerY}
          />
        ) : null}
      </AnimatePresence>,
      document.body
    );

  if (reduceMotion) {
    return (
      <section
        aria-label={title}
        className="border-foreground/20 bg-background border-y"
      >
        <div className="mx-auto max-w-[100vw] px-5 py-6 md:px-8 md:py-10">
          <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-editorial font-bold text-2xl lowercase tracking-tight md:text-3xl">
              {title}
            </h2>
            <p className="font-graffiti text-foreground text-xs uppercase tracking-[0.3em] sm:text-end">
              {dateRange}
            </p>
          </header>
          <div className="max-h-[min(70vh,640px)] min-h-[200px] w-full overflow-x-auto pb-4">
            <div className="flex w-max shrink-0 justify-end gap-0 ps-[224px] md:ps-[352px]">
              {slides.map((slide, index) => {
                const foreign = externalLinkProps(slide.href);
                return (
                  <figure
                    className="relative aspect-square h-[min(66.667vh,65rem)] w-[min(66.667vh,65rem)] max-w-[min(92vw,1040px)] shrink-0 overflow-hidden bg-muted transition-opacity hover:opacity-95 focus-within:opacity-95 focus-within:ring-2 focus-within:ring-ring"
                    key={`${slide.href}-${index.toString()}`}
                  >
                    <Link
                      aria-label={`Visit: ${slide.alt}`}
                      className="relative block size-full outline-offset-4"
                      href={slide.href}
                      {...foreign}
                      prefetch={!isExternalHref(slide.href)}
                    >
                      <Image
                        alt={slide.alt}
                        className="object-cover select-none"
                        draggable={false}
                        fill
                        sizes="(max-width: 768px) 45vw, 280px"
                        src={slide.src}
                      />
                    </Link>
                  </figure>
                );
              })}
            </div>
          </div>
          {watermark ? (
            <p
              className="font-graffiti mt-8 text-lg uppercase opacity-80"
              style={{ color: HERO_BRAND_RED }}
            >
              {watermark}
            </p>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={title}
      className="relative w-full bg-background"
      ref={sectionRef}
      style={{ height: scrollTunnelHeightStyle }}
    >
      {portalCursor}
      <div
        className="sticky top-(--site-sticky-top-offset) flex h-[calc(100vh-var(--site-sticky-top-offset))] min-h-112 w-full flex-col overflow-hidden pt-4 md:pt-6"
        ref={stickyRef}
      >
        <header className="relative z-1 flex shrink-0 flex-col gap-2 px-5 pb-4 sm:flex-row sm:items-end sm:justify-between md:px-8">
          <h2 className="font-editorial font-bold text-2xl lowercase tracking-tight md:text-3xl">
            {title}
          </h2>
          <p className="font-graffiti text-muted-foreground text-xs uppercase tracking-[0.35em] sm:text-end">
            {dateRange}
          </p>
        </header>

        <div
          className="relative flex min-h-0 w-full flex-1 flex-col justify-center overflow-hidden"
          ref={viewportRef}
        >
          <motion.div
            className="flex w-max max-w-none shrink-0 justify-end ps-[224px] md:ps-[352px]"
            ref={trackRef}
            style={{ x: panX }}
          >
            {slides.map((slide, index) => {
              const foreign = externalLinkProps(slide.href);
              const hideSystemCursor =
                lockNativeVisitCursor &&
                (hoveredArchiveIndex === index || visitExitRunning);
              return (
                <motion.figure
                  className="relative shrink-0 overflow-hidden bg-muted"
                  key={`${slide.href}-${slide.src}-${index.toString()}`}
                  style={{
                    height: tilePx,
                    marginInlineStart: index === 0 ? 0 : marginStack,
                    width: tilePx,
                    zIndex: index,
                  }}
                >
                  <Link
                    aria-label={`Visit: ${slide.alt}`}
                    className={cn(
                      "relative block size-full outline-none outline-offset-4 select-none touch-manipulation focus-visible:ring-2 focus-visible:ring-ring",
                      hideSystemCursor ? "cursor-none" : "cursor-pointer"
                    )}
                    href={slide.href}
                    {...foreign}
                    onMouseEnter={(e) => {
                      setVisitExitRunning(false);
                      setHoveredArchiveIndex(index);
                      setVisitLayerMounted(true);
                      visitPointerX.set(e.clientX);
                      visitPointerY.set(e.clientY);
                    }}
                    onMouseLeave={(e) => {
                      visitPointerX.set(e.clientX);
                      visitPointerY.set(e.clientY);
                      setHoveredArchiveIndex(null);
                      if (visitMountedRef.current) {
                        setVisitExitRunning(true);
                      }
                      setVisitLayerMounted(false);
                    }}
                    prefetch={!isExternalHref(slide.href)}
                  >
                    <Image
                      alt={slide.alt}
                      className="object-cover pointer-events-none select-none"
                      draggable={false}
                      fill
                      priority={index < 2}
                      sizes="(max-width: 768px) 45vw, 560px"
                      src={slide.src}
                    />
                  </Link>
                </motion.figure>
              );
            })}
          </motion.div>
        </div>

        {watermark ? (
          <p
            className="font-graffiti pointer-events-none absolute bottom-4 left-5 z-50 max-w-[min(18rem,70vw)] text-lg leading-tight uppercase opacity-[0.85] md:bottom-6 md:left-8 md:text-xl"
            style={{ color: HERO_BRAND_RED }}
          >
            {watermark}
          </p>
        ) : null}
      </div>
    </section>
  );
}
