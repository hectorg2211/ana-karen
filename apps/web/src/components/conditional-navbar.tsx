"use client";

import { usePathname } from "next/navigation";
import type { NavigationData } from "@/types";

import { Navbar } from "./navbar";

type ConditionalNavbarProps = NavigationData;

/** Hides the global Sanity navbar on `/` where the scroll-brand hero includes its own chrome. */
export function ConditionalNavbar(props: ConditionalNavbarProps) {
  const pathname = usePathname();
  if (pathname === "/") {
    return null;
  }
  return <Navbar {...props} />;
}
