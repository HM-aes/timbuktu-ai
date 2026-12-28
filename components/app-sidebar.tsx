"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { House } from "lucide-react";
import { PORTFOLIO_ICONS } from "@/components/portfolio/icons";
import { StatusDot, statusLabel } from "@/components/portfolio/status";
import { Label } from "@/components/ui/label";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import {
  ABOUT_AVAILABILITY,
  ABOUT_BIO,
  ABOUT_FOCUS,
  aboutLinks,
} from "@/components/portfolio/about-panel";
import { PORTFOLIO_PRODUCTS, type PortfolioStatus } from "@/lib/products";
import { CONTACT_EMAIL } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";

const STATUS_ORDER: PortfolioStatus[] = ["live", "beta", "coming-soon"];

const STACK_USAGE: [string, number][] = Object.entries(
  PORTFOLIO_PRODUCTS.flatMap((product) => product.stack).reduce<Record<string, number>>(
    (counts, tech) => ({ ...counts, [tech]: (counts[tech] ?? 0) + 1 }),
    {},
  ),
).sort((a, b) => b[1] - a[1]);

/**
 * sidebar-09: icon rail plus a second panel.
 * The rail is the product navigation. The panel lists those products.
 */
export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const productId = useSearchParams().get("product");
  const { setOpen } = useSidebar();
  const [query, setQuery] = useState("");
  const [liveOnly, setLiveOnly] = useState(false);
  const hydrated = useHydrated();

  function goHome() {
    setQuery("");
    setLiveOnly(false);
    setOpen(true);
  }

  const active =
    PORTFOLIO_PRODUCTS.find((product) => product.id === productId) ?? null;

  const listed = PORTFOLIO_PRODUCTS.filter((product) => {
    if (liveOnly && product.status !== "live") return false;
    const haystack =
      `${product.name} ${product.tagline} ${product.category} ${product.stack.join(" ")}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  return (
    <Sidebar
      collapsible="icon"
      className="overflow-hidden *:data-[sidebar=sidebar]:flex-row"
      {...props}
    >
      <Sidebar
        collapsible="none"
        className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
                <Link href="/">
                  <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
                    TA
                  </span>
                  <span className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">Intel AI</span>
                    <span className="truncate text-xs">Portfolio</span>
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent className="overscroll-contain group-data-[collapsible=icon]:overflow-y-auto">
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 md:px-0">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    tooltip={{ children: "Home", hidden: false }}
                    isActive={active === null}
                    className="px-2.5 md:px-2"
                  >
                    <Link href="/" onClick={goHome}>
                      <House />
                      <span>Home</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {PORTFOLIO_PRODUCTS.map((product) => {
                  const Icon = PORTFOLIO_ICONS[product.icon];
                  return (
                    <SidebarMenuItem key={product.id}>
                      <SidebarMenuButton
                        asChild
                        tooltip={{ children: product.name, hidden: false }}
                        isActive={active?.id === product.id}
                        className="px-2.5 md:px-2"
                      >
                        <Link
                          href={`/?product=${product.id}`}
                          onClick={() => setOpen(true)}
                        >
                          <Icon />
                          <span>{product.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-xs font-medium">
                    HM
                  </span>
                  <span className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">Hassan Mohamed</span>
                    <span className="truncate text-xs">{CONTACT_EMAIL}</span>
                  </span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <Sidebar collapsible="none" className="hidden min-h-0 flex-1 md:flex">
        <SidebarHeader className="gap-3.5 border-b p-4">
          <div className="flex w-full items-center justify-between">
            <div className="text-base font-medium text-foreground">
              {active ? active.name : "Products"}
            </div>
            <Label className="flex items-center gap-2 text-sm">
              <span>Live</span>
              <Switch
                className="shadow-none"
                checked={liveOnly}
                onCheckedChange={setLiveOnly}
              />
            </Label>
          </div>
          {/* Client-only: password managers (Proton Pass, 1Password) rewrite the DOM around inputs before hydration. */}
          {hydrated ? (
            <SidebarInput
              placeholder="Type to search..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          ) : (
            <div className="h-8 w-full rounded-md border border-input bg-background" aria-hidden />
          )}
        </SidebarHeader>
        <SidebarContent className="gap-0 overscroll-contain">
          {active ? (
            <SidebarGroup className="border-b px-4 py-4">
              <SidebarGroupLabel className="h-auto px-0 pb-3">
                What it does
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <ul className="space-y-2.5 text-xs leading-5 text-sidebar-foreground/80">
                  {active.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-[var(--signal)]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </SidebarGroupContent>
            </SidebarGroup>
          ) : null}

          <SidebarGroup className="px-0 py-0">
            <SidebarGroupLabel className="h-auto px-4 pt-4 pb-1">
              Products · {listed.length}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              {listed.length === 0 ? (
                <p className="px-4 py-6 text-xs text-muted-foreground">
                  No product matches that search.
                </p>
              ) : null}
              {listed.map((product) => (
                <Link
                  href={`/?product=${product.id}`}
                  key={product.id}
                  data-active={active?.id === product.id}
                  className="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent"
                >
                  <span className="flex w-full items-center gap-2">
                    <StatusDot status={product.status} />
                    <span className="font-medium">{product.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {statusLabel(product.status)}
                    </span>
                  </span>
                  <span className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
                    {product.category}
                    {product.saas ? " · SaaS" : ""}
                  </span>
                  <span className="line-clamp-2 w-full text-xs whitespace-break-spaces text-muted-foreground">
                    {product.tagline}
                  </span>
                  <span className="flex flex-wrap gap-1">
                    {product.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-sidebar-border px-1.5 py-0.5 text-[0.6875rem] text-sidebar-foreground/75"
                      >
                        {tech}
                      </span>
                    ))}
                  </span>
                </Link>
              ))}
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="border-b px-4 py-4">
            <SidebarGroupLabel className="h-auto px-0 pb-3">Status</SidebarGroupLabel>
            <SidebarGroupContent>
              <ul className="space-y-2 text-xs">
                {STATUS_ORDER.map((status) => (
                  <li key={status} className="flex items-center gap-2">
                    <StatusDot status={status} />
                    <span>{statusLabel(status)}</span>
                    <span className="ml-auto tabular-nums text-muted-foreground">
                      {PORTFOLIO_PRODUCTS.filter((product) => product.status === status).length}
                    </span>
                  </li>
                ))}
              </ul>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="border-b px-4 py-4">
            <SidebarGroupLabel className="h-auto px-0 pb-3">Stack</SidebarGroupLabel>
            <SidebarGroupContent>
              <ul className="space-y-2 text-xs">
                {STACK_USAGE.map(([tech, count]) => (
                  <li key={tech} className="flex items-center gap-2">
                    <span>{tech}</span>
                    <span className="ml-auto tabular-nums text-muted-foreground">
                      {count} {count === 1 ? "product" : "products"}
                    </span>
                  </li>
                ))}
              </ul>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="border-b px-4 py-4">
            <SidebarGroupLabel className="h-auto px-0 pb-3">About</SidebarGroupLabel>
            <SidebarGroupContent className="space-y-4 text-xs leading-5">
              <p className="text-sidebar-foreground/80">{ABOUT_BIO}</p>
              <div className="flex flex-wrap gap-1">
                {ABOUT_FOCUS.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-sidebar-border px-1.5 py-0.5 text-[0.6875rem]"
                  >
                    {item}
                  </span>
                ))}
              </div>
              <p className="text-muted-foreground">{ABOUT_AVAILABILITY}</p>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="px-4 py-4">
            <SidebarGroupLabel className="h-auto px-0 pb-3">Links</SidebarGroupLabel>
            <SidebarGroupContent>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/contact" className="hover:text-[var(--signal)]">
                    Contact page
                  </Link>
                </li>
                <li>
                  <Link href="/legacy" className="hover:text-[var(--signal)]">
                    Intel AI company site
                  </Link>
                </li>
                {aboutLinks().map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="hover:text-[var(--signal)]">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Sidebar>
  );
}
