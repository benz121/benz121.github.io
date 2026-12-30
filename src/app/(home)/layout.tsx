import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen, FileText, Search, Shield } from "lucide-react";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { SITE_CONFIG } from "@/lib/constants";

export default function HomeGroupLayout({ children }: { children: ReactNode }) {
  return (
    <HomeLayout
      nav={{
        title: (
          <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
            <Shield className="h-4 w-4 text-fd-primary" />
            {SITE_CONFIG.title}
          </span>
        ),
        url: "/",
      }}
      links={[
        { text: "Docs", url: "/docs", active: "nested-url" },
        { text: "Blog", url: "/blog", active: "nested-url" },
        { text: "GitHub", url: SITE_CONFIG.repoUrl, external: true },
      ]}
    >
      {children}
      <footer className="mt-16 border-t border-fd-border py-8 text-center text-xs text-fd-muted-foreground">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span>{SITE_CONFIG.title}: Windows DFIR, Event Logs, and Security Notes</span>
          <div className="flex items-center gap-4">
            <Link href="/docs" className="inline-flex items-center gap-1 hover:text-fd-foreground">
              <BookOpen className="h-3.5 w-3.5" />
              Docs
            </Link>
            <Link href="/blog" className="inline-flex items-center gap-1 hover:text-fd-foreground">
              <FileText className="h-3.5 w-3.5" />
              Blog
            </Link>
            <span className="inline-flex items-center gap-1">
              <Search className="h-3.5 w-3.5" />
              Isolated static search
            </span>
          </div>
        </div>
      </footer>
    </HomeLayout>
  );
}
