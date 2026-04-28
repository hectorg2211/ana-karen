import { sanityFetch } from "@workspace/sanity/live";
import { queryHomePageData } from "@workspace/sanity/query";

import { GrungeHomeStatic } from "@/components/demo/grunge-home-static";
import { PageBuilder } from "@/components/pagebuilder";
import { getSEOMetadata } from "@/lib/seo";

/** `false` = hard-coded grunge preview on `/` (until you move blocks into Sanity). */
const USE_CMS_HOME_PAGE = false;

async function fetchHomePageData() {
  return await sanityFetch({
    query: queryHomePageData,
  });
}

export async function generateMetadata() {
  if (!USE_CMS_HOME_PAGE) {
    return getSEOMetadata({
      title: "Grunge home preview",
      description:
        "Temporary hard-coded brutalist / editorial home preview. Enable USE_CMS_HOME_PAGE for Sanity content.",
      slug: "/",
    });
  }

  const { data: homePageData } = await fetchHomePageData();
  return getSEOMetadata({
    title: homePageData?.title ?? homePageData?.seoTitle,
    description: homePageData?.description ?? homePageData?.seoDescription,
    slug: "/",
    contentId: homePageData?._id,
    contentType: homePageData?._type,
  });
}

export default async function Page() {
  if (!USE_CMS_HOME_PAGE) {
    return <GrungeHomeStatic />;
  }

  const { data: homePageData } = await fetchHomePageData();

  if (!homePageData) {
    return <div>No home page data</div>;
  }

  const { _id, _type, pageBuilder } = homePageData ?? {};

  return <PageBuilder id={_id} pageBuilder={pageBuilder ?? []} type={_type} />;
}
