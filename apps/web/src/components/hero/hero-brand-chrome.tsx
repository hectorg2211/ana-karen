"use client";

import { motion, useTransform } from "framer-motion";
import Link from "next/link";
import { useId } from "react";

import { HERO_BRAND_RED } from "@/components/hero/hero-brand-tokens";
import { LiquidGlassDistortionSvg } from "@/components/hero/liquid-glass-distortion-svg";
import { useHeroBrandScrollMotion } from "@/contexts/hero-brand-scroll-context";

/**
 * Top social + menu row. macOS-style “liquid glass” (blur + SVG displacement +
 * frosted tint + inset shine), scroll-strengthened, based on lucasromerodb/liquid-glass-effect-macos.
 *
 * NOTE: Don’t wrap `backdrop-filter` in a `mask-*` ancestor — Chromium/WebKit often drop /
 * corrupt backdrop blur behind masks.
 */
export function HeroBrandChrome() {
  const accent = HERO_BRAND_RED;
  const scrollProgress = useHeroBrandScrollMotion();

  const filterId = `liquid-glass-${useId().replace(/:/g, "")}`;

  /** Blur + tints track progress smoothly; SVG displacement scale is driven in the filter */
  const liquidBackdrop = useTransform(
    scrollProgress,
    [0, 1],
    ["blur(0px)", "blur(7px)"],
  );

  const liquidGlassFilter = `url(#${filterId})`;

  const readTint = useTransform(
    scrollProgress,
    [0, 1],
    ["rgba(0,0,0,0)", "rgba(0,0,0,0.1)"],
  );

  const edgeFade = useTransform(scrollProgress, [0, 1], [0, 0.04]);

  const specOpacity = useTransform(scrollProgress, [0, 1], [0, 0.07]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[120]">
      <LiquidGlassDistortionSvg
        filterId={filterId}
        scrollProgress={scrollProgress}
      />

      <motion.div className="relative isolate border-0 pt-0 shadow-none outline-none">
        {/* backdrop + filter MUST NOT live under mask-image (fixes “no blur” regression) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 isolate"
          style={{
            WebkitBackdropFilter: liquidBackdrop,
            backdropFilter: liquidBackdrop,
            WebkitFilter: liquidGlassFilter,
            filter: liquidGlassFilter,
          }}
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ backgroundColor: readTint }}
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-white/[0.04] via-transparent to-transparent"
          style={{ opacity: specOpacity }}
        />

        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{ opacity: edgeFade }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
        </motion.div>

        <div className="relative z-[3] flex w-full items-center justify-between gap-4 px-4 py-2 md:gap-6 md:px-6 md:py-2.5">
          <nav
            aria-label="Social shortcuts"
            className="pointer-events-auto flex min-w-0 flex-wrap items-center justify-start gap-x-3 gap-y-1 md:gap-x-4"
          >
            {["WA", "X", "IG", "LI", "EMAIL"].map((label) => (
              <Link
                className="font-mono text-[10px] uppercase tracking-widest underline-offset-4 hover:underline md:text-[11px]"
                href="#"
                key={label}
                style={{ color: accent }}
              >
                {label}
              </Link>
            ))}
          </nav>
          <button
            aria-label="Open menu"
            className="pointer-events-auto flex min-h-[44px] min-w-[44px] shrink-0 flex-col items-center justify-center gap-1"
            style={{ color: accent }}
            type="button"
          >
            <span className="h-0.5 w-6 bg-current" />
            <span className="h-0.5 w-4 bg-current" />
          </button>
        </div>
      </motion.div>
    </header>
  );
}
