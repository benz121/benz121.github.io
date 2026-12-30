import { docsSource } from "@/lib/source";
import { createFromSource } from "fumadocs-core/search/server";

export const revalidate = false;

export const { staticGET: GET } = createFromSource(docsSource, {
  language: "english",
  buildIndex(page) {
    const tags = new Set<string>([
      page.data.category,
      ...page.data.os,
      ...page.data.tags.map((t) => t.toLowerCase()),
    ]);
    return {
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      id: page.url,
      tags: [...tags],
      structuredData: page.data.structuredData,
    };
  },
});
