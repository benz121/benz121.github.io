import type { ReactNode } from "react";
import { docsSource } from "@/lib/source";
import { DocsLayoutShell } from "@/components/docs-layout-shell";

export default function DocsSectionLayout({ children }: { children: ReactNode }) {
  return <DocsLayoutShell tree={docsSource.pageTree}>{children}</DocsLayoutShell>;
}
