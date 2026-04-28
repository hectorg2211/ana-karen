/**
 * Decorative SVG noise for grunge / brutalist hero sections.
 * Purely visual; hidden from assistive tech.
 */
export function HeroDecorations() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      <svg
        aria-hidden
        className="-translate-x-1/4 absolute top-0 left-0 h-32 w-32 text-foreground/15 md:h-40 md:w-40"
        fill="none"
        focusable="false"
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Scribble decoration</title>
        <path
          d="M10 60c20-30 50-40 80-20M15 70c25-15 55-10 75 5M20 45c15 25 45 35 70 20"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
        <path
          d="M85 15l8 18 18 4-14 12 4 18-16-8-16 8 4-18-14-12 18-4z"
          fill="currentColor"
          opacity="0.35"
        />
      </svg>
      <svg
        aria-hidden
        className="absolute top-1/4 -right-2 h-20 w-20 rotate-12 text-foreground/20 md:right-4"
        fill="currentColor"
        focusable="false"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Lightning decoration</title>
        <path d="M38 4L20 28h12L14 60l34-36H32L38 4z" />
      </svg>
      <svg
        aria-hidden
        className="absolute bottom-8 left-1/3 h-16 w-16 -rotate-6 text-foreground/12"
        fill="none"
        focusable="false"
        viewBox="0 0 80 80"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>Star decoration</title>
        <path
          d="M40 6l6 18 18 2-14 12 4 18-14-10-14 10 4-18-14-12 18-2z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
