"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Calendar, Clock, RotateCcw, Sparkles, X } from "lucide-react";
import { OS_LABELS, type OsTag } from "@/lib/constants";
import { OsBadge } from "@/components/article-meta";

export interface BlogListItem {
  url: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  os: string[];
  tags: string[];
  readingTime?: string;
  author: string;
  featured?: boolean;
}

type SortKey = "newest" | "oldest" | "title" | "shortest";

function parseMinutes(rt?: string): number {
  if (!rt) return 999;
  const m = rt.match(/(\d+)/);
  return m ? Number(m[1]) : 999;
}

interface BlogExplorerProps {
  posts: BlogListItem[];
}

export function BlogExplorer({ posts }: BlogExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedOs, setSelectedOs] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tagParam = params.get("tag");
    if (tagParam) setSelectedTag(tagParam);
  }, []);

  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [posts]);

  const availableOs = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      for (const os of post.os) set.add(os);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) set.add(tag);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const filtered = useMemo(() => {
    const list = posts.filter((post) => {
      if (selectedCategory !== "all" && post.category !== selectedCategory) return false;
      if (selectedOs !== "all" && !post.os.includes(selectedOs)) return false;
      if (selectedTag !== "all" && !post.tags.includes(selectedTag)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.date.localeCompare(b.date);
        case "title":
          return a.title.localeCompare(b.title);
        case "shortest":
          return parseMinutes(a.readingTime) - parseMinutes(b.readingTime);
        case "newest":
        default:
          return b.date.localeCompare(a.date);
      }
    });
  }, [posts, selectedCategory, selectedOs, selectedTag, sortBy]);

  const hasFilters =
    selectedCategory !== "all" || selectedOs !== "all" || selectedTag !== "all";

  function resetFilters() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTag("all");
    setSortBy("newest");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs font-medium text-fd-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          >
            <option value="all">All categories</option>
            {availableCategories.map(([category, count]) => (
              <option key={category} value={category}>
                {category} ({count})
              </option>
            ))}
          </select>

          <select
            value={selectedOs}
            onChange={(e) => setSelectedOs(e.target.value)}
            aria-label="Filter by operating system"
            className="h-9 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs font-medium text-fd-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          >
            <option value="all">All OS</option>
            {availableOs.map((osKey) => (
              <option key={osKey} value={osKey}>
                {OS_LABELS[osKey as OsTag] ?? osKey}
              </option>
            ))}
          </select>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label="Filter by tag"
            className="h-9 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs font-medium text-fd-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          >
            <option value="all">All tags</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

          <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs text-fd-muted-foreground sm:text-sm">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort blog posts"
              className="w-full bg-transparent text-xs font-medium text-fd-foreground focus:outline-none sm:w-auto sm:text-sm"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title A-Z</option>
              <option value="shortest">Shortest</option>
            </select>
          </label>
        </div>

        <span className="text-xs text-fd-muted-foreground sm:shrink-0">
          {filtered.length} {filtered.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
            >
              {selectedCategory}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedOs !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedOs("all")}
              className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
            >
              {OS_LABELS[selectedOs as OsTag] ?? selectedOs}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedTag !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
            >
              {selectedTag}
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-fd-muted-foreground hover:text-fd-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-fd-border bg-fd-card/40 px-6 py-12 text-center">
          <p className="text-sm font-medium text-fd-foreground">No posts match those filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-medium text-fd-primary-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((post) => (
            <Link
              key={post.url}
              href={post.url}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-5 transition hover:border-fd-primary/50 hover:shadow-sm"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-fd-secondary px-2 py-0.5 text-xs font-medium text-fd-secondary-foreground">
                  {post.category}
                </span>
                {post.os.map((os) => (
                  <OsBadge key={os} os={os} />
                ))}
                {post.featured && (
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                )}
              </div>

              <h2 className="text-lg font-semibold leading-snug text-fd-foreground transition group-hover:text-fd-primary">
                {post.title}
              </h2>
              <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-fd-muted-foreground">
                {post.description}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-fd-border pt-3 text-xs text-fd-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.date}
                </span>
                {post.readingTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readingTime}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
