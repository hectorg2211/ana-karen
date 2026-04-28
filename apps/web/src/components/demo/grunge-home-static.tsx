/**
 * Temporary hard-coded home preview for the grunge / brutalist editorial layout.
 * In `apps/web/src/app/page.tsx`, set `USE_CMS_HOME_PAGE` to `true` when page builder comes from Sanity.
 */

import { GrungeSiteFooter } from "@/components/grunge-site-footer";
import { HeroBrandChrome } from "@/components/hero/hero-brand-chrome";
import { HeroScrollBrand } from "@/components/hero/hero-scroll-brand";
import { DualStripGalleries } from "@/components/sections/dual-strip-galleries";
import { PosterArchiveHorizontal } from "@/components/sections/poster-archive-horizontal";
import { SplitScrollGallery } from "@/components/sections/split-scroll-gallery";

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
      <DualStripGalleries
        description={`${HOME_HERO_COPY.brandWord} — complementary strips slide past each other while you scroll, after the stacked archive lane.`}
        eyebrow={`${HOME_HERO_COPY.brandWord} · parallel lanes`}
        title="Opposite motion strips"
      />
      <GrungeSiteFooter brandWord={HOME_HERO_COPY.brandWord} />
    </>
  );
}
