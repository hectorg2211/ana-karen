"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { PropsWithChildren } from "react";

import { AccentCursor } from "@/components/accent-cursor";
import { HeroBrandScrollProvider } from "@/contexts/hero-brand-scroll-context";

const queryClient = new QueryClient();

export function Providers({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        disableTransitionOnChange
        enableColorScheme
        enableSystem
      >
        <HeroBrandScrollProvider>
          <AccentCursor />
          {children}
        </HeroBrandScrollProvider>
      </NextThemesProvider>
    </QueryClientProvider>
  );
}
