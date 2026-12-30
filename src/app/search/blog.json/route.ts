import { blogSource } from "@/lib/source";
import { createFromSource } from "fumadocs-core/search/server";

export const revalidate = false;

export const { staticGET: GET } = createFromSource(blogSource, {
  language: "english",
  buildIndex(page) {
    const categorySlug = page.data.category.toLowerCase().replace(/\s+/g, "-");
    const tags = new Set<string>([
      categorySlug,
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
