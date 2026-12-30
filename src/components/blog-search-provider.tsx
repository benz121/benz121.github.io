"use client";

import type { ReactNode } from "react";
import { SearchProvider } from "fumadocs-ui/contexts/search";
import { ScopedSearchDialog } from "@/components/search-dialog";

const BLOG_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Forensics", value: "forensics" },
  { label: "Event Logs", value: "event-logs" },
  { label: "Cloud", value: "cloud-investigation" },
  { label: "Pentesting", value: "pentesting" },
];

export function BlogSearchProvider({ children }: { children: ReactNode }) {
  return (
    <SearchProvider
      SearchDialog={(props) => (
        <ScopedSearchDialog
          {...props}
          scopeLabel="Blog"
          placeholder="Search forensic write-ups and blog posts..."
          endpoint="/search/blog.json"
          filters={BLOG_FILTER_OPTIONS}
        />
      )}
    >
      {children}
    </SearchProvider>
  );
}
