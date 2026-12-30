"use client";

import type { ReactNode } from "react";
import type * as PageTree from "fumadocs-core/page-tree";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DocsSearchProvider } from "@/components/docs-search-provider";
import { SiteHeader } from "@/components/site-header";

function DocsHeader() {
  return (
    <SiteHeader
      fixed
      showSearch
      searchLabel="Search docs"
      showDocsSidebarToggle
    />
  );
}

interface DocsLayoutShellProps {
  tree: PageTree.Root;
  children: ReactNode;
}

export function DocsLayoutShell({ tree, children }: DocsLayoutShellProps) {
  return (
    <DocsSearchProvider>
      <div className="pt-14 [--fd-banner-height:3.5rem] [--fd-header-height:0px]">
        <DocsLayout
          tree={tree}
          links={[]}
          nav={{ enabled: true }}
          searchToggle={{ enabled: false }}
          themeSwitch={{ enabled: false }}
          sidebar={{
            collapsible: true,
          }}
          slots={{
            header: DocsHeader,
          }}
        >
          {children}
        </DocsLayout>
      </div>
    </DocsSearchProvider>
  );
}
