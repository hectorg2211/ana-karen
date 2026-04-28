"use client";

import { motionValue, type MotionValue } from "framer-motion";
import {
  createContext,
  useContext,
  useMemo,
  type PropsWithChildren,
} from "react";

const HeroBrandScrollContext = createContext<MotionValue<number> | null>(null);

/** Shared fallback when no provider (no layout registration). Must be one module-level instance for stable hook refs. */
const fallbackProgress = motionValue(0);

/** Drives navbar logo fade while a scroll-branding hero animates (0 = hidden scroll, 1 = finished). */
export function HeroBrandScrollProvider({ children }: PropsWithChildren) {
  const progress = useMemo(() => motionValue(0), []);

  return (
    <HeroBrandScrollContext.Provider value={progress}>
      {children}
    </HeroBrandScrollContext.Provider>
  );
}

export function useHeroBrandScrollMotion(): MotionValue<number> {
  const ctx = useContext(HeroBrandScrollContext);
  return ctx ?? fallbackProgress;
}
