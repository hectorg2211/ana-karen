"use client";

import type { MotionValue } from "framer-motion";
import { useMotionValueEvent } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

/** Max displacement when `scrollProgress` is 1 — must stay in sync with tuning */
export const LIQUID_GLASS_DISPLACEMENT_SCALE_MAX = 32;

/**
 * SVG filter from
 * {@link https://github.com/lucasromerodb/liquid-glass-effect-macos liquid-glass-effect-macos}.
 * Scale is driven by scroll so distortion eases to 0 (no snap vs `filter: none`).
 */
export function LiquidGlassDistortionSvg({
  filterId,
  scrollProgress,
}: {
  readonly filterId: string;
  readonly scrollProgress: MotionValue<number>;
}) {
  const displacementRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const syncScale = useCallback(
    (v: number) => {
      const clamped = Math.min(1, Math.max(0, v));
      displacementRef.current?.setAttribute(
        "scale",
        String(clamped * LIQUID_GLASS_DISPLACEMENT_SCALE_MAX),
      );
    },
    [],
  );

  useMotionValueEvent(scrollProgress, "change", syncScale);

  useEffect(() => {
    syncScale(scrollProgress.get());
  }, [scrollProgress, syncScale]);

  return (
    <svg aria-hidden className="absolute size-0" role="presentation">
      <title>Liquid glass distortion filter</title>
      <defs>
        <filter
          filterUnits="objectBoundingBox"
          height="100%"
          id={filterId}
          width="100%"
          x="0%"
          y="0%"
        >
          <feTurbulence
            baseFrequency="0.01 0.01"
            numOctaves="1"
            result="turbulence"
            seed="5"
            type="fractalNoise"
          />
          <feComponentTransfer in="turbulence" result="mapped">
            <feFuncR amplitude="1" exponent="10" offset="0.5" type="gamma" />
            <feFuncG amplitude="0" exponent="1" offset="0" type="gamma" />
            <feFuncB amplitude="0" exponent="1" offset="0.5" type="gamma" />
          </feComponentTransfer>

          <feGaussianBlur in="turbulence" result="softMap" stdDeviation="0.8" />

          <feSpecularLighting
            in="softMap"
            lightingColor="white"
            result="specLight"
            specularConstant="1"
            specularExponent="100"
            surfaceScale="1.5"
          >
            <fePointLight x="-200" y="-200" z="300" />
          </feSpecularLighting>

          <feComposite
            in="specLight"
            k1="0"
            k2="1"
            k3="1"
            k4="0"
            operator="arithmetic"
            result="litImage"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="softMap"
            ref={displacementRef}
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
