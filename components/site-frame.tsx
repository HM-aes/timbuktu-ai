"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import LenisProvider from "@/components/lenis-provider";
import Header from "@/components/header";
import SiteIntro from "@/components/site-intro";
import Footer from "@/components/layout/footer";

/**
 * The INTEL AI Command Center (`/`) owns its full-viewport three-column layout
 * without Lenis or marketing chrome. Secondary routes keep the existing chrome.
 */
export default function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const commandCenter = pathname === "/";

  if (commandCenter) {
    return <>{children}</>;
  }

  return (
    <LenisProvider>
      <Header />
      <main id="top">{children}</main>
      <SiteIntro />
      <Footer />
    </LenisProvider>
  );
}
