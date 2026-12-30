import type { ReactNode } from "react";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Shield } from "lucide-react";
import { BlogSearchProvider } from "@/components/blog-search-provider";
import { SITE_CONFIG } from "@/lib/constants";

export default function BlogSectionLayout({ children }: { children: ReactNode }) {
  return (
    <BlogSearchProvider>
      <HomeLayout
        nav={{
          title: (
            <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
              <Shield className="h-4 w-4 text-fd-primary" />
              {SITE_CONFIG.title} Blog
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
      </HomeLayout>
    </BlogSearchProvider>
  );
}
