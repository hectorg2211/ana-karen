"use client";

import { useEffect, useState } from "react";

import { HERO_BRAND_RED } from "@/components/hero/hero-brand-tokens";

export const ACCENT_CURSOR_DOT_PX = 18;

const DOT_PX = ACCENT_CURSOR_DOT_PX;

/**
 * Solid accent red disk (no blend mode — avoids `difference` cyan shift on light surfaces).
 * `(pointer: fine)` only — skipped on coarse / touch-first pointers.
 */
export function AccentCursor() {
  const [finePointer, setFinePointer] = useState<boolean | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [onDocument, setOnDocument] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = (): void => {
      setFinePointer(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!finePointer) {
      document.documentElement.removeAttribute("data-accent-cursor");
      return;
    }

    document.documentElement.setAttribute("data-accent-cursor", "on");

    const move = (e: MouseEvent): void => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    const leave = (): void => setOnDocument(false);
    const enter = (): void => setOnDocument(true);

    window.addEventListener("mousemove", move);
    document.documentElement.addEventListener("mouseleave", leave);
    document.documentElement.addEventListener("mouseenter", enter);

    return (): void => {
      document.documentElement.removeAttribute("data-accent-cursor");
      window.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
      document.documentElement.removeEventListener("mouseenter", enter);
    };
  }, [finePointer]);

  const showDot = finePointer !== false && finePointer !== null && onDocument;

  if (finePointer === false || finePointer === null) {
    return null;
  }

  return (
    <span
      aria-hidden
      className="accent-cursor-dot pointer-events-none fixed top-0 left-0 rounded-full [-webkit-backface-visibility:hidden] [backface-visibility:hidden]"
      style={{
        width: DOT_PX,
        height: DOT_PX,
        backgroundColor: HERO_BRAND_RED,
        opacity: showDot ? 1 : 0,
        transform: `translate3d(${pos.x - DOT_PX / 2}px, ${pos.y - DOT_PX / 2}px, 0)`,
        transition: "opacity 0.22s ease",
        zIndex: 40_001,
      }}
    />
  );
}
