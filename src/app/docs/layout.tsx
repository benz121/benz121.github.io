import type { ReactNode } from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { Shield } from "lucide-react";
import { docsSource } from "@/lib/source";
import { DocsSearchProvider } from "@/components/docs-search-provider";
import { SITE_CONFIG } from "@/lib/constants";

export default function DocsSectionLayout({ children }: { children: ReactNode }) {
  return (
    <DocsSearchProvider>
      <DocsLayout
        tree={docsSource.pageTree}
        nav={{
          title: (
            <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
              <Shield className="h-4 w-4 text-fd-primary" />
              {SITE_CONFIG.title} Docs
            </span>
          ),
          url: "/",
        }}
        links={[
          { text: "Home", url: "/" },
          { text: "Blog", url: "/blog", active: "nested-url" },
          { text: "GitHub", url: SITE_CONFIG.repoUrl, external: true },
        ]}
      >
        {children}
      </DocsLayout>
    </DocsSearchProvider>
  );
}
