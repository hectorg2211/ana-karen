"use client";

import { motion, useTransform } from "framer-motion";
import Link from "next/link";
import { useId } from "react";

import {
  HERO_BRAND_CHROME_ID,
  HERO_BRAND_RED,
} from "@/components/hero/hero-brand-tokens";
import { LiquidGlassDistortionSvg } from "@/components/hero/liquid-glass-distortion-svg";
import { useHeroBrandScrollMotion } from "@/contexts/hero-brand-scroll-context";

/**
 * Top social + menu row — scroll-strengthened blur + SVG displacement (“liquid glass”).
 * No tinted/satin overlays: those stacked into an off-tone band behind the chrome on light heroes.
 *
 * NOTE: Don’t wrap `backdrop-filter` in a `mask-*` ancestor — Chromium/WebKit often drop /
 * corrupt backdrop blur behind masks.
 */
export function HeroBrandChrome() {
  const accent = HERO_BRAND_RED;
  const scrollProgress = useHeroBrandScrollMotion();

  const filterId = `liquid-glass-${useId().replace(/:/g, "")}`;

  const liquidBackdrop = useTransform(
    scrollProgress,
    [0, 1],
    ["blur(0px)", "blur(7px)"]
  );

  const liquidGlassFilter = `url(#${filterId})`;

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-[120]"
      id={HERO_BRAND_CHROME_ID}
    >
      <LiquidGlassDistortionSvg
        filterId={filterId}
        scrollProgress={scrollProgress}
      />

      <motion.div className="relative isolate border-0 pt-0 shadow-none outline-none">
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
