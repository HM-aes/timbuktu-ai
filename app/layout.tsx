import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Inter } from "next/font/google";
import SiteFrame from "@/components/site-frame";
import { cn } from "@/lib/utils";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "INTEL AI",
  description:
    "Personal command center for AI, cyber security, and open-source news. Daily brief and one-click source skills.",
  openGraph: {
    title: "INTEL AI",
    description:
      "Personal command center for AI, cyber security, and open-source news.",
  },
};

// Apply the saved theme before paint. Dark ("vault graphite") is the default
// so recruiters never see a light-to-dark flash on load.
const themeScript = `(function(){
  try {
    var saved = localStorage.getItem("theme");
    var dark = saved !== "light";
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.location.pathname === "/legacy" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.setAttribute("data-intro", "pending");
    }
  } catch(e) {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(plusJakartaSans.variable, jetbrains.variable, inter.variable, "dark")}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <style
          dangerouslySetInnerHTML={{
            __html: `html[data-intro="pending"] [data-intro-nav-shell]{visibility:hidden}html[data-intro="pending"] .hero-gateway [data-hero-badge],html[data-intro="pending"] .hero-gateway [data-hero-brand],html[data-intro="pending"] .hero-gateway [data-hero-line],html[data-intro="pending"] .hero-gateway [data-hero-lede],html[data-intro="pending"] .hero-gateway [data-hero-cta],html[data-intro="pending"] .hero-gateway [data-hero-trust]{opacity:0}`,
          }}
        />
      </head>
      <body className="bg-background text-foreground font-sans antialiased selection:bg-[color-mix(in_srgb,var(--signal)_28%,transparent)] selection:text-foreground">
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
