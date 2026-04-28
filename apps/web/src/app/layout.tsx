import "@workspace/ui/globals.css";

import "@/styles/accent-cursor.css";

import { SanityLive } from "@workspace/sanity/live";
import {
  Anton,
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Permanent_Marker,
} from "next/font/google";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { Suspense } from "react";
import { preconnect, prefetchDNS } from "react-dom";

import { ConditionalNavbar } from "@/components/conditional-navbar";
import { FooterServer, FooterSkeleton } from "@/components/footer";
import { CombinedJsonLd } from "@/components/json-ld";
import { PreviewBar } from "@/components/preview-bar";
import { Providers } from "@/components/providers";
import { getNavigationData } from "@/lib/navigation";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const fontGraffiti = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-graffiti-fam",
});

const fontEditorial = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-editorial-fam",
});

const fontHeroBrand = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hero-brand",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preconnect("https://cdn.sanity.io");
  prefetchDNS("https://cdn.sanity.io");
  const nav = await getNavigationData();
  return (
    <html
      className={`${fontSans.variable} ${fontMono.variable} ${fontGraffiti.variable} ${fontEditorial.variable} ${fontHeroBrand.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="site-grunge min-w-0 overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <Providers>
          <ConditionalNavbar
            navbarData={nav.navbarData}
            settingsData={nav.settingsData}
          />
          {children}
          <Suspense fallback={<FooterSkeleton />}>
            <FooterServer />
          </Suspense>
          <SanityLive />
          <CombinedJsonLd includeOrganization includeWebsite />
          {(await draftMode()).isEnabled && (
            <>
              <PreviewBar />
              <VisualEditing />
            </>
          )}
        </Providers>
      </body>
    </html>
  );
}
