/**
 * Temporary hard-coded home preview for the grunge / brutalist editorial layout.
 * In `apps/web/src/app/page.tsx`, set `USE_CMS_HOME_PAGE` to `true` when page builder comes from Sanity.
 *
 * Feature cards are inlined (static Lucide icons) so this file stays a Server Component.
 * `FeatureCardsWithIcon` + `SanityIcon` use `DynamicIcon` and require a client boundary.
 */

import { MoonStar, PenLine, Zap } from "lucide-react";
import Link from "next/link";

import { HeroBrandChrome } from "@/components/hero/hero-brand-chrome";
import { HeroScrollBrand } from "@/components/hero/hero-scroll-brand";
import { CTABlock } from "@/components/sections/cta";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { PosterArchiveHorizontal } from "@/components/sections/poster-archive-horizontal";
import { SplitScrollGallery } from "@/components/sections/split-scroll-gallery";
import type { PagebuilderType } from "@/types";

const BLOCK_KEY = {
  editorial: "static-editorial",
  chaos: "static-chaos-strip",
};

/** Mirrors `<HeroScrollBrand />` lines — gallery below echoes this lane */
const HOME_HERO_COPY = {
  brandWord: "TRASVINA",
  editorialLine: "From space and stills to the language of the frame—",
  freedomLine:
    "Every delivery is tuned to read visual, dynamic, and unmistakably cinematic on screen.",
  subscriptionLine:
    "Interior design and photography, stretched into production design for film.",
} as const;

const SPLIT_SCROLL_AFTER_HERO_COPY = {
  eyebrow: `${HOME_HERO_COPY.brandWord} · continuity`,
  title: "Interior craft, photographic rhythm, film-facing delivery",
  description: `${HOME_HERO_COPY.subscriptionLine} These selects spill out from that promise — interiors, still references, and finishing beats gathered along one lane. ${HOME_HERO_COPY.freedomLine} ${HOME_HERO_COPY.editorialLine}`,
} as const;

const ctaRichText = [
  {
    _key: "cta-rt1",
    _type: "block" as const,
    children: [
      {
        _key: "cta-rs1",
        _type: "span" as const,
        marks: [] as string[],
        text: "This CTA lifts the bordered slab + eyebrow badge pattern from the page builder. Wire `cta`, `buttons[]`, and `richText[]` from Sanity.",
      },
    ],
    markDefs: [],
    style: "normal" as const,
  },
] satisfies NonNullable<PagebuilderType<"cta">["richText"]>;

const ctaButtons = [
  {
    _key: "cta-main",
    _type: "button" as const,
    href: "mailto:hello@example.com",
    openInNewTab: false,
    text: "Email placeholder",
    variant: "default" as const,
  },
];

const ctaBlock: PagebuilderType<"cta"> = {
  _key: "static-cta",
  _type: "cta",
  eyebrow: "CTA eyebrow slot",
  title: "Book the messy roadmap",
  richText: ctaRichText,
  buttons: ctaButtons,
};

function faqParagraph(key: string, text: string) {
  return {
    _key: key,
    _type: "block" as const,
    children: [
      {
        _key: `${key}-span`,
        _type: "span" as const,
        marks: [] as string[],
        text,
      },
    ],
    markDefs: [],
    style: "normal" as const,
  };
}

const faqBlock = {
  _key: "static-faq",
  _type: "faqAccordion" as const,
  eyebrow: "FAQ accordion slot",
  link: undefined,
  subtitle:
    "Accordion pulls resolved FAQ documents — these IDs are fabricated for localhost preview.",
  title: "Answers you’ll replace",
  faqs: [
    {
      _type: "faq" as const,
      _id: "faq-preview-1",
      title: "Why does this break every layout rule?",
      richText: [
        faqParagraph(
          "frt1",
          "Because brutalism is the brief: loud type, tactile borders, overlays."
        ),
      ],
    },
    {
      _type: "faq" as const,
      _id: "faq-preview-2",
      title: "When do we wire Sanity?",
      richText: [
        faqParagraph(
          "frt2",
          "Flip `USE_CMS_HOME_PAGE` in `page.tsx`, publish blocks in Studio, delete this demo component."
        ),
      ],
    },
    {
      _type: "faq" as const,
      _id: "faq-preview-3",
      title: "Can we calm it down?",
      richText: [
        faqParagraph(
          "frt3",
          "Yes — reduce rotations, swap Permanent Marker for a grotesk, or isolate grunge CSS to `.site-grunge` sections only."
        ),
      ],
    },
  ],
} as unknown as PagebuilderType<"faqAccordion">;

/** Mirrors `featureCardsIcon` layout without `SanityIcon` / `DynamicIcon` (RSC-safe). */
function StaticFeatureGrid() {
  const rows = [
    {
      Icon: Zap,
      body: "Sharp offset shadows & thick borders translate straight from JSX to Portable Text captions.",
      rotate: "-rotate-1",
      title: "Lightning stacks",
    },
    {
      Icon: PenLine,
      body: "Intentionally break alignment; keep body copy readable in editorial serif.",
      rotate: "rotate-1",
      title: "Anti-grid notes",
    },
    {
      Icon: MoonStar,
      body: "Noise overlay + gritty hero decorations are global; tighten per-route in Sanity when you want calm pages.",
      rotate: "-rotate-2 md:rotate-0",
      title: "Y2K static",
    },
  ];
  return (
    <section className="my-6 md:my-16" id="features">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex w-full flex-col items-center text-center md:text-start">
          <p className="mb-4 font-graffiti text-foreground text-sm uppercase tracking-[0.3em]">
            Editorial rhythm
          </p>
          <h2 className="mb-6 max-w-4xl text-balance font-editorial font-bold text-3xl uppercase tracking-tight md:text-5xl md:normal-case md:tracking-normal">
            Grunge components list
          </h2>
          <p className="mx-auto max-w-3xl font-editorial text-base text-muted-foreground md:text-lg">
            Mixed hierarchy: monospace labels, serif body, graffiti display.
            Sanity fields will drive this block via{" "}
            <code className="font-mono text-foreground text-sm">
              featureCardsIcon
            </code>
            .
          </p>
        </div>
        <div className="mx-auto mt-16 grid gap-8 lg:grid-cols-3">
          {rows.map((row, index) => (
            <div
              className={`border-foreground border-b-8 border-solid border-l border-r border-t-4 bg-accent p-8 shadow-[6px_6px_0_0_rgb(24_24_24)] ${row.rotate} md:min-h-75 [.dark]:shadow-[6px_6px_0_0_oklch(0.85_0.01_85_/_0.25)]`}
              key={`static-fc-${index.toString()}`}
            >
              <span className="mb-9 flex w-fit items-center justify-center border-2 border-foreground bg-background p-3">
                <row.Icon className="size-8" strokeWidth={1.5} />
              </span>
              <h3 className="mb-2 font-graffiti text-2xl uppercase">
                {row.title}
              </h3>
              <p className="text-balance font-editorial text-base text-muted-foreground leading-7">
                {row.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Extra HTML-only editorial strip — optional future PT / custom component */
function EditorialChaosStrip() {
  return (
    <section
      aria-labelledby={BLOCK_KEY.editorial}
      className="border-foreground/40 border-y-2 bg-muted/30 py-14"
    >
      <div className="container relative px-4 md:px-6">
        <div className="relative mx-auto max-w-5xl overflow-visible">
          <p
            className="-translate-x-4 -rotate-6 font-graffiti text-foreground/10 text-xl uppercase lg:text-4xl"
            id={BLOCK_KEY.editorial}
          >
            READ BETWEEN LAYERS
          </p>
          <div className="relative z-[1] -mt-6 grid gap-6 md:-mt-10 md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-2xl font-editorial text-foreground text-lg italic leading-snug md:text-2xl [&_strong]:font-bold [&_strong]:text-foreground">
              Overlapping type is intentional. Swap this paragraph for{" "}
              <strong>Sanity-controlled rich text</strong> inside a bespoke
              block or extend{" "}
              <code className="font-mono text-sm">richTextBlock</code>.
            </p>
            <Link
              className="justify-self-start border-foreground border-x-8 border-y-8 bg-background px-4 py-3 font-graffiti text-sm uppercase underline decoration-dotted underline-offset-4 md:-rotate-2 md:justify-self-end"
              href="/blog"
            >
              Blog →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Hard-coded home layout composing real page-builder section components */
export function GrungeHomeStatic() {
  return (
    <>
      {/* Full-viewport hero: fixed chrome is a sibling, not nested inside the scroll section */}
      <div className="w-full min-w-0 bg-background">
        <HeroBrandChrome />
        <HeroScrollBrand
          brandWord={HOME_HERO_COPY.brandWord}
          editorialLine={HOME_HERO_COPY.editorialLine}
          freedomLine={HOME_HERO_COPY.freedomLine}
          subscriptionLine={HOME_HERO_COPY.subscriptionLine}
        />
      </div>
      <SplitScrollGallery
        eyebrow={SPLIT_SCROLL_AFTER_HERO_COPY.eyebrow}
        description={SPLIT_SCROLL_AFTER_HERO_COPY.description}
        title={SPLIT_SCROLL_AFTER_HERO_COPY.title}
      />
      <PosterArchiveHorizontal
        dateRange="APR. 2019–2024"
        title="poster design archive"
        watermark={`${HOME_HERO_COPY.brandWord} STUDIO`}
      />
      <main
        className="mx-auto mb-12 mt-0 flex w-full max-w-[min(92rem,100vw-1.5rem)] flex-col gap-20 md:mb-16 md:gap-24"
        data-preview="grunge-home-static"
      >
        <EditorialChaosStrip />
        <StaticFeatureGrid />
        <section className="-rotate-1 border-double border-x-8 border-y-8 border-foreground px-4 py-10 md:rotate-0">
          <div className="container flex flex-wrap items-end gap-4">
            <h2
              className="font-graffiti text-3xl uppercase sm:text-5xl"
              id={BLOCK_KEY.chaos}
            >
              Strip border preview
            </h2>
            <p className="max-w-lg font-mono text-muted-foreground text-xs uppercase tracking-widest">
              Double border + slight tilt — copy the pattern into a future
              Portable Text custom component.
            </p>
          </div>
        </section>
        <CTABlock {...ctaBlock} />
        <div id="static-faq">
          <FaqAccordion {...faqBlock} />
        </div>
      </main>
    </>
  );
}
