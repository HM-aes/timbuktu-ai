"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DataTable } from "@/components/data-table";
import { AboutPanel } from "@/components/portfolio/about-panel";
import { AppSidebar } from "@/components/app-sidebar";
import { PORTFOLIO_ICONS } from "@/components/portfolio/icons";
import { StatusDot, statusLabel } from "@/components/portfolio/status";
import { SectionCards } from "@/components/section-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  CV_URL,
  PORTFOLIO_PRODUCTS,
  getPortfolioProduct,
  type PortfolioLinks,
  type PortfolioProduct,
} from "@/lib/products";

const ACTIONS: { key: keyof PortfolioLinks; label: string }[] = [
  { key: "demo", label: "Live demo" },
  { key: "caseStudy", label: "Case study" },
  { key: "github", label: "GitHub" },
];

export function PortfolioDashboard() {
  const productId = useSearchParams().get("product");
  const selected = productId ? getPortfolioProduct(productId) : undefined;

  return (
    <SidebarProvider
      className="min-h-svh bg-background text-foreground [font-family:var(--font-inter),sans-serif]"
      style={{ "--sidebar-width": "350px" } as CSSProperties}
    >
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur-md">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-1 data-[orientation=vertical]:h-4"
          />
          <p className="truncate text-sm text-muted-foreground">
            {selected ? (
              <>
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                <span className="px-1.5" aria-hidden>
                  /
                </span>
                <span className="text-foreground">{selected.name}</span>
              </>
            ) : (
              "Home"
            )}
          </p>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="ml-auto lg:hidden">
                About
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="[font-family:var(--font-inter),sans-serif]"
            >
              <SheetHeader>
                <SheetTitle>About</SheetTitle>
                <SheetDescription>
                  Hassan Mohamed, AI engineer in Porto.
                </SheetDescription>
              </SheetHeader>
              <AboutPanel />
            </SheetContent>
          </Sheet>
        </header>

        <div className="flex flex-1 flex-col gap-8 p-4 md:p-6">
          <section className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                Hassan — AI Engineer building RAG compliance &amp; OSINT tools ·
                Porto
              </h1>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button asChild>
                <Link href="/contact">Contact</Link>
              </Button>
              {CV_URL ? (
                <Button asChild variant="outline">
                  <a href={CV_URL}>Download CV</a>
                </Button>
              ) : (
                <Button variant="outline" disabled>
                  Download CV
                </Button>
              )}
            </div>
          </section>

          {selected ? <ProductDetail product={selected} /> : <Overview />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Overview() {
  return (
    <>
      <SectionCards />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PORTFOLIO_PRODUCTS.map((product) => {
          const Icon = PORTFOLIO_ICONS[product.icon];
          return (
            <Card key={product.id} className="shadow-none">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-9 place-items-center rounded-md border bg-muted/40">
                    <Icon className="size-4" />
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <StatusDot status={product.status} />
                    {statusLabel(product.status)}
                  </span>
                </div>
                <CardTitle className="text-base">{product.name}</CardTitle>
                <CardDescription className="line-clamp-3">
                  {product.tagline}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/?product=${product.id}`}>Open</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Projects</h2>
        <DataTable />
      </section>
    </>
  );
}

function ProductDetail({ product }: { product: PortfolioProduct }) {
  const actions = ACTIONS.filter((action) => product.links[action.key]);

  return (
    <article className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-medium tracking-tight">{product.name}</h2>
        <Badge variant="outline" className="gap-1.5">
          <StatusDot status={product.status} />
          {statusLabel(product.status)}
        </Badge>
      </div>
      <p className="text-base leading-7 text-muted-foreground">
        {product.tagline}
      </p>
      <div className="flex flex-wrap gap-2">
        {product.stack.map((item) => (
          <Badge key={item} variant="secondary">
            {item}
          </Badge>
        ))}
      </div>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-foreground">
        {product.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <div className="grid aspect-video place-items-center rounded-xl border border-dashed bg-muted/30 text-sm text-muted-foreground">
        Screenshot
      </div>
      {actions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {actions.map((action) => (
            <Button key={action.key} asChild variant="outline">
              <a
                href={product.links[action.key]}
                target="_blank"
                rel="noreferrer"
              >
                {action.label}
              </a>
            </Button>
          ))}
        </div>
      ) : null}
    </article>
  );
}
