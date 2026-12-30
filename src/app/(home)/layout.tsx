import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SITE_CONFIG } from "@/lib/constants";

export default function HomeGroupLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader showSearch={false} />
      <div className="flex-1">{children}</div>
      <footer className="mt-16 border-t border-fd-border py-8 text-xs text-fd-muted-foreground">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span>{SITE_CONFIG.title}: Windows DFIR, Event Logs, and Security Notes</span>
          <div className="flex items-center gap-4">
            <Link href="/docs" className="hover:text-fd-foreground">
              Docs
            </Link>
            <Link href="/blog" className="hover:text-fd-foreground">
              Blog
            </Link>
            <a
              href={SITE_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-fd-foreground"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
