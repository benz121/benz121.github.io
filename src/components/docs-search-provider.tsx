"use client";

import type { ReactNode } from "react";
import { SearchProvider } from "fumadocs-ui/contexts/search";
import { ScopedSearchDialog } from "@/components/search-dialog";

const DOCS_FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Event Logs", value: "event-logs" },
  { label: "MITRE", value: "mitre-attack" },
  { label: "Windows", value: "windows" },
];

export function DocsSearchProvider({ children }: { children: ReactNode }) {
  return (
    <SearchProvider
      SearchDialog={(props) => (
        <ScopedSearchDialog
          {...props}
          scopeLabel="Docs"
          placeholder="Search Windows Event Logs and MITRE artifacts..."
          endpoint="/search/docs.json"
          filters={DOCS_FILTER_OPTIONS}
        />
      )}
    >
      {children}
    </SearchProvider>
  );
}
