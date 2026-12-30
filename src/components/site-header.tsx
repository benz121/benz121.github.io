"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Shield } from "lucide-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { ThemeSwitch } from "fumadocs-ui/layouts/shared/slots/theme-switch";
import { SidebarTrigger } from "fumadocs-ui/layouts/docs/slots/sidebar";
import { SITE_CONFIG } from "@/lib/constants";

interface SiteHeaderProps {
  showSearch?: boolean;
  searchLabel?: string;
  showDocsSidebarToggle?: boolean;
  fixed?: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/docs", label: "Docs", match: (p: string) => p === "/docs" || p.startsWith("/docs/") },
  { href: "/blog", label: "Blog", match: (p: string) => p === "/blog" || p.startsWith("/blog/") },
];

export function SiteHeader({
  showSearch = false,
  searchLabel = "Search",
  showDocsSidebarToggle = false,
  fixed = false,
}: SiteHeaderProps) {
  const pathname = usePathname() || "/";
  const { setOpenSearch } = useSearchContext();

  return (
    <header
      className={`${
        fixed ? "fixed inset-x-0 top-0 z-50" : "sticky top-0 z-40"
      } h-14 w-full border-b border-fd-border bg-fd-background/95 backdrop-blur supports-[backdrop-filter]:bg-fd-background/80`}
    >
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-2 px-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-5">
          {showDocsSidebarToggle && (
            <SidebarTrigger
              aria-label="Toggle docs navigation"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-fd-border text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-foreground md:hidden"
            >
              <Menu className="h-4 w-4" />
            </SidebarTrigger>
          )}

          <Link
            href="/"
            aria-label={SITE_CONFIG.title}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold tracking-tight text-fd-foreground sm:gap-2"
          >
            <Shield className="h-4 w-4 text-fd-primary" />
            <span className="hidden sm:inline">{SITE_CONFIG.title}</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-0.5 sm:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition sm:px-2.5 sm:text-sm ${
                    active
                      ? "bg-fd-secondary text-fd-foreground"
                      : "text-fd-muted-foreground hover:bg-fd-accent/70 hover:text-fd-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {showSearch && (
            <button
              type="button"
              onClick={() => setOpenSearch(true)}
              aria-label={searchLabel}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-fd-border bg-fd-card px-2.5 text-xs text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-foreground sm:px-3"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{searchLabel}</span>
              <kbd className="hidden rounded border border-fd-border bg-fd-background px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>
          )}
          <ThemeSwitch mode="light-dark" />
        </div>
      </div>
    </header>
  );
}
