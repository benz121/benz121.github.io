import { notFound } from "next/navigation";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { getMDXComponents } from "@/components/mdx-components";
import { docsSource } from "@/lib/source";
import { ArticleMeta } from "@/components/article-meta";
import { DocsCatalog, type DocCatalogItem } from "@/components/docs-catalog";

export default async function DocPage(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = docsSource.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const isDocsRoot = !params.slug || params.slug.length === 0;

  const catalogItems: DocCatalogItem[] = isDocsRoot
    ? docsSource
        .getPages()
        .filter((p) => p.url !== "/docs")
        .map((p) => ({
          url: p.url,
          title: p.data.title,
          description: p.data.description ?? "",
          category: p.data.category,
          os: p.data.os,
          tactic: p.data.tactic,
          techniqueIds: p.data.techniqueIds,
          channel: p.data.channel,
          tags: p.data.tags,
        }))
    : [];

  return (
    <DocsPage toc={page.data.toc} full={isDocsRoot ? true : page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>

      {!isDocsRoot && (
        <ArticleMeta
          tagHrefPrefix="/docs"
          os={page.data.os}
          tags={page.data.tags}
          category={page.data.category === "event-logs" ? "Event Log" : page.data.category === "mitre-attack" ? "MITRE ATT&CK" : "Overview"}
          tactic={page.data.tactic}
          techniqueIds={page.data.techniqueIds}
          channel={page.data.channel}
          updated={page.data.updated}
        />
      )}

      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>

      {isDocsRoot && catalogItems.length > 0 && <DocsCatalog items={catalogItems} />}
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return docsSource.generateParams();
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = docsSource.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
