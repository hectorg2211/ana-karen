import Link from "next/link";

import { HERO_BRAND_RED } from "@/components/hero/hero-brand-tokens";

export type GrungeSiteFooterProps = {
  /** Single word studio mark — matches hero / watermark */
  brandWord?: string;
  /** Slim line below the logo block */
  tagline?: string;
};

const NAV_CONNECT = [
  { href: "mailto:hello@example.com", label: "hello@example.com" },
  { href: "https://instagram.com", label: "Instagram" },
] as const;

const NAV_PAGES = [
  { href: "/blog", label: "Notes" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

/** Site footer tuned to the editorial lanes (graffiti + monospace; dividers use soft border tokens). */
export function GrungeSiteFooter({
  brandWord = "TRASVINA",
  tagline = "Interior, stills, delivery — framed for motion.",
}: GrungeSiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-labelledby="site-footer-brand"
      className="relative border-border/45 border-t bg-background pb-12 pt-14 md:pt-16"
    >
      <div className="mx-auto w-full max-w-[min(92rem,100vw-1.5rem)] px-5 pb-14 md:px-8 md:pb-16">
          <div className="grid gap-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-20 md:items-start">
            <div className="space-y-6">
              <p className="font-graffiti text-foreground text-xs uppercase tracking-[0.42em]">
                Studio · colophon
              </p>
              <div className="space-y-4">
                <div className="-rotate-1">
                  <h2
                    className="font-graffiti text-foreground text-[clamp(1.75rem,5vw,2.85rem)] uppercase leading-none tracking-[0.12em]"
                    id="site-footer-brand"
                  >
                    <span>{brandWord}</span>{" "}
                    <span aria-hidden style={{ color: HERO_BRAND_RED }}>
                      ╱
                    </span>{" "}
                    studio
                  </h2>
                </div>
                <p className="max-w-md font-editorial text-muted-foreground text-sm leading-relaxed md:text-base">
                  {tagline}
                </p>
                <div
                  aria-hidden
                  className="h-[3px] w-28 max-w-full rounded-none"
                  style={{ backgroundColor: HERO_BRAND_RED }}
                />
              </div>
            </div>

            <div className="grid gap-12 sm:grid-cols-2">
              <div className="space-y-6">
                <h3 className="font-semibold font-mono text-foreground text-xs uppercase tracking-[0.35em]">
                  Connect
                </h3>
                <ul className="flex flex-col gap-4 ps-5 border-s-2 border-border/75">
                  {NAV_CONNECT.map((link) => (
                    <li key={link.href}>
                      <Link
                        className="font-editorial text-muted-foreground text-base underline decoration-dotted decoration-foreground/25 underline-offset-4 transition-colors hover:text-foreground"
                        href={link.href}
                        rel={
                          link.href.startsWith("http") ? "noopener noreferrer" : undefined
                        }
                        target={
                          link.href.startsWith("http") ? "_blank" : undefined
                        }
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-6">
                <h3 className="font-semibold font-mono text-foreground text-xs uppercase tracking-[0.35em]">
                  Navigate
                </h3>
                <ul className="space-y-3">
                  {NAV_PAGES.map((link) => (
                    <li key={link.href}>
                      <Link
                        className="font-graffiti text-foreground/90 text-sm uppercase tracking-[0.18em] transition-colors hover:text-foreground hover:underline hover:decoration-dotted"
                        href={link.href}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

      <div className="border-border/35 border-t bg-muted/15">
        <div className="mx-auto flex w-full max-w-[min(92rem,100vw-1.5rem)] flex-col-reverse items-center gap-6 px-5 py-8 md:flex-row md:justify-between md:px-8 md:py-9">
          <p className="text-pretty font-mono text-muted-foreground text-xs uppercase tracking-widest">
            © {year} {brandWord} Studio · all rights reserved
          </p>
          <p className="font-editorial max-w-xl text-muted-foreground/90 text-sm italic leading-snug md:text-end">
            Press & collabs mirror the messy edges of{" "}
            <span style={{ color: HERO_BRAND_RED }} aria-hidden>[</span>
            pre-production staging
            <span style={{ color: HERO_BRAND_RED }} aria-hidden>
              ]
            </span>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
