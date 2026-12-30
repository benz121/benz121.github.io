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
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-fd-foreground sm:text-4xl">
          Blog
        </h1>
        <p className="mt-1.5 text-sm text-fd-muted-foreground sm:text-base">
          Forensic investigations, Windows Event Log guides, and cloud security notes.
        </p>
      </header>

      <BlogExplorer posts={posts} />
    </main>
  );
}
