import type { ReactNode } from "react";
import { BlogSearchProvider } from "@/components/blog-search-provider";
import { SiteHeader } from "@/components/site-header";

export default function BlogSectionLayout({ children }: { children: ReactNode }) {
  return (
    <BlogSearchProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader showSearch searchLabel="Search blog" />
        <div className="flex-1">{children}</div>
      </div>
    </BlogSearchProvider>
  );
}
