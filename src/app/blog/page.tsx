import type { Metadata } from "next";
import { blogSource } from "@/lib/source";
import { BlogExplorer, type BlogListItem } from "@/components/blog-explorer";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Cybersecurity investigation write-ups covering forensics, Windows Event Logs, pentesting, and cloud security.",
};

export default function BlogIndexPage() {
  const posts: BlogListItem[] = blogSource
    .getPages()
    .map((page) => ({
      url: page.url,
      slug: page.slugs.join("/"),
      title: page.data.title,
      description: page.data.description ?? "",
      date: page.data.date,
      category: page.data.category,
      os: page.data.os,
      tags: page.data.tags,
      readingTime: page.data.readingTime,
      author: page.data.author ?? "Uday",
      featured: page.data.featured,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-fd-primary">
          Security Blog
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-fd-foreground sm:text-4xl">
          Investigations & Field Notes
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-fd-muted-foreground sm:text-base">
          Filter by category, operating system, or tag. Blog search uses its own isolated index (<code>/search/blog.json</code>) so results never mix with documentation pages.
        </p>
      </header>

      <BlogExplorer posts={posts} />
    </main>
  );
}
