"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Calendar, Clock, RotateCcw, Search, Sparkles } from "lucide-react";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { BLOG_CATEGORIES, OS_LABELS, OS_TAGS, type OsTag } from "@/lib/constants";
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
  const { setOpenSearch } = useSearchContext();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedOs, setSelectedOs] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortKey>("newest");

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag, count]) => ({ tag, count }));
  }, [posts]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      map.set(post.category, (map.get(post.category) ?? 0) + 1);
    }
    return map;
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (selectedCategory !== "all" && post.category !== selectedCategory) return false;
      if (selectedOs !== "all" && !post.os.includes(selectedOs)) return false;
      if (selectedTag !== "all" && !post.tags.includes(selectedTag)) return false;
      if (q) {
        const hay = [
          post.title,
          post.description,
          post.category,
          ...post.os,
          ...post.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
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
  }, [posts, selectedCategory, selectedOs, selectedTag, query, sortBy]);

  const hasFilters =
    selectedCategory !== "all" ||
    selectedOs !== "all" ||
    selectedTag !== "all" ||
    query.trim().length > 0;

  function resetFilters() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTag("all");
    setQuery("");
    setSortBy("newest");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter posts by title, event ID, tag, or topic..."
            aria-label="Filter blog posts"
            className="w-full rounded-lg border border-fd-border bg-fd-card py-2.5 pl-9 pr-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none focus:ring-2 focus:ring-fd-primary/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setOpenSearch(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-fd-border bg-fd-secondary px-3 py-2.5 text-sm font-medium text-fd-secondary-foreground transition hover:bg-fd-accent sm:flex-none"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Full Blog Search</span>
            <kbd className="hidden rounded border border-fd-border bg-fd-background px-1.5 py-0.5 text-[10px] font-mono text-fd-muted-foreground sm:inline">
              Ctrl K
            </kbd>
          </button>

          <label className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 text-sm text-fd-muted-foreground sm:flex-none">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort blog posts"
              className="w-full bg-transparent text-sm text-fd-foreground focus:outline-none sm:w-auto"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A-Z</option>
              <option value="shortest">Shortest read</option>
            </select>
          </label>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-fd-border bg-fd-card/50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground">
            Category
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedCategory === "all"
                ? "bg-fd-primary text-fd-primary-foreground"
                : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            All ({posts.length})
          </button>
          {BLOG_CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(active ? "all" : category)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-fd-primary text-fd-primary-foreground"
                    : count === 0
                      ? "border border-dashed border-fd-border bg-transparent text-fd-muted-foreground hover:bg-fd-accent/60"
                      : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground">
            OS
          </span>
          <button
            type="button"
            onClick={() => setSelectedOs("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedOs === "all"
                ? "bg-fd-primary text-fd-primary-foreground"
                : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            All OS
          </button>
          {OS_TAGS.map((osKey: OsTag) => {
            const active = selectedOs === osKey;
            return (
              <button
                key={osKey}
                type="button"
                onClick={() => setSelectedOs(active ? "all" : osKey)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-fd-primary text-fd-primary-foreground"
                    : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
                }`}
              >
                {OS_LABELS[osKey]}
              </button>
            );
          })}
        </div>

        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground">
              Tags
            </span>
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                selectedTag === "all"
                  ? "bg-fd-foreground text-fd-background"
                  : "bg-fd-muted text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              all
            </button>
            {availableTags.map(({ tag, count }) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? "all" : tag)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                    active
                      ? "bg-fd-foreground text-fd-background"
                      : "bg-fd-muted text-fd-muted-foreground hover:text-fd-foreground"
                  }`}
                >
                  #{tag} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-fd-muted-foreground">
        <span>
          Showing <strong className="text-fd-foreground">{filtered.length}</strong> of {posts.length} posts
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-md border border-fd-border px-2.5 py-1 font-medium text-fd-foreground transition hover:bg-fd-accent"
          >
            <RotateCcw className="h-3 w-3" />
            Reset filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-fd-border bg-fd-card/40 px-6 py-12 text-center">
          <p className="text-sm font-medium text-fd-foreground">No posts match your current filters.</p>
          <p className="mt-1 text-xs text-fd-muted-foreground">
            Try clearing the category, OS, or tag filter, or run Full Blog Search.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-medium text-fd-primary-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all filters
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
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-fd-muted-foreground">
                {post.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {post.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-fd-muted px-2 py-0.5 text-[11px] text-fd-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-fd-border pt-3 text-xs text-fd-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  {post.readingTime && (
                    <>
                      <Clock className="h-3.5 w-3.5" />
                      {post.readingTime}
                    </>
                  )}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
