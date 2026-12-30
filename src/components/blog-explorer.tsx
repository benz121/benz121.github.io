"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, RotateCcw, Sparkles } from "lucide-react";
import { OS_LABELS, type OsTag } from "@/lib/constants";
import { OsBadge } from "@/components/article-meta";
import { FilterBar, type FilterGroupConfig } from "@/components/filter-bar";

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
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
  }, [posts]);

  const availableOs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const os of post.os) counts.set(os, (counts.get(os) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: OS_LABELS[value as OsTag] ?? value, count }));
  }, [posts]);

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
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

  function resetFilters() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTag("all");
    setSortBy("newest");
  }

  const filterGroups: FilterGroupConfig[] = [
    {
      id: "category",
      label: "Category",
      value: selectedCategory,
      allLabel: "All categories",
      options: availableCategories,
      onChange: setSelectedCategory,
    },
    {
      id: "os",
      label: "OS",
      value: selectedOs,
      allLabel: "All OS",
      options: availableOs,
      onChange: setSelectedOs,
    },
    {
      id: "tag",
      label: "Tag",
      value: selectedTag,
      allLabel: "All tags",
      options: availableTags,
      onChange: setSelectedTag,
    },
    {
      id: "sort",
      label: "Sort",
      value: sortBy,
      allLabel: "Newest",
      kind: "sort",
      options: [
        { value: "newest", label: "Newest" },
        { value: "oldest", label: "Oldest" },
        { value: "title", label: "Title A-Z" },
        { value: "shortest", label: "Shortest" },
      ],
      onChange: (v) => setSortBy(v as SortKey),
    },
  ];

  return (
    <div className="space-y-5">
      <FilterBar
        groups={filterGroups}
        resultCount={filtered.length}
        resultLabel="post"
        onReset={resetFilters}
      />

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
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-fd-primary">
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
