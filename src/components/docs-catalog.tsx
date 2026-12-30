"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, RotateCcw, Shield, X } from "lucide-react";
import { OS_LABELS, type OsTag } from "@/lib/constants";
import { OsBadge } from "@/components/article-meta";

export interface DocCatalogItem {
  url: string;
  title: string;
  description: string;
  category: string;
  os: string[];
  tactic?: string;
  techniqueIds?: string[];
  channel?: string;
  tags: string[];
}

interface DocsCatalogProps {
  items: DocCatalogItem[];
}

export function DocsCatalog({ items }: DocsCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedOs, setSelectedOs] = useState<string>("all");
  const [selectedTactic, setSelectedTactic] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tagParam = params.get("tag");
    if (tagParam) setSelectedTag(tagParam);
  }, []);

  const tactics = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.tactic) set.add(item.tactic);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [items]);

  const availableOs = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      for (const os of item.os) set.add(os);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [items]);

  const availableTags = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      for (const tag of item.tags) set.add(tag);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
      if (selectedOs !== "all" && !item.os.includes(selectedOs)) return false;
      if (selectedTactic !== "all" && item.tactic !== selectedTactic) return false;
      if (selectedTag !== "all" && !item.tags.includes(selectedTag)) return false;
      return true;
    });
  }, [items, selectedCategory, selectedOs, selectedTactic, selectedTag]);

  const hasFilters =
    selectedCategory !== "all" ||
    selectedOs !== "all" ||
    selectedTactic !== "all" ||
    selectedTag !== "all";

  function reset() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTactic("all");
    setSelectedTag("all");
  }

  return (
    <div className="not-prose mt-8 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by docs section"
            className="h-9 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs font-medium text-fd-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          >
            <option value="all">All sections</option>
            <option value="event-logs">Event Logs</option>
            <option value="mitre-attack">MITRE ATT&CK</option>
          </select>

          <select
            value={selectedTactic}
            onChange={(e) => setSelectedTactic(e.target.value)}
            aria-label="Filter by MITRE tactic"
            className="h-9 rounded-lg border border-fd-border bg-fd-card px-2.5 text-xs font-medium text-fd-foreground focus:border-fd-primary focus:outline-none sm:text-sm"
          >
            <option value="all">All tactics</option>
            {tactics.map((t) => (
              <option key={t} value={t}>
                {t}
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
        </div>

        <span className="text-xs text-fd-muted-foreground sm:shrink-0">
          {filtered.length} {filtered.length === 1 ? "guide" : "guides"}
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
              {selectedCategory === "event-logs" ? "Event Logs" : "MITRE ATT&CK"}
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedTactic !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedTactic("all")}
              className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary px-2.5 py-0.5 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
            >
              {selectedTactic}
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
            onClick={reset}
            className="inline-flex items-center gap-1 text-xs font-medium text-fd-muted-foreground hover:text-fd-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <Link
            key={item.url}
            href={item.url}
            className="group flex flex-col rounded-lg border border-fd-border bg-fd-card p-4 transition hover:border-fd-primary/50"
          >
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {item.os.map((os) => (
                <OsBadge key={os} os={os} />
              ))}
              <span className="inline-flex items-center gap-1 rounded bg-fd-secondary px-1.5 py-0.5 text-[11px] font-medium text-fd-secondary-foreground">
                {item.category === "event-logs" ? (
                  <BookOpen className="h-3 w-3" />
                ) : (
                  <Shield className="h-3 w-3" />
                )}
                {item.category === "event-logs" ? "Event Log" : item.tactic ?? "MITRE ATT&CK"}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-fd-foreground group-hover:text-fd-primary">
              {item.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs text-fd-muted-foreground">{item.description}</p>
            {(item.channel || (item.techniqueIds && item.techniqueIds.length > 0)) && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {item.channel && (
                  <code className="rounded bg-fd-muted px-1.5 py-0.5 text-[10px] font-mono text-fd-muted-foreground">
                    {item.channel}
                  </code>
                )}
                {item.techniqueIds?.slice(0, 3).map((tid) => (
                  <code
                    key={tid}
                    className="rounded bg-fd-muted px-1.5 py-0.5 text-[10px] font-mono text-fd-foreground"
                  >
                    {tid}
                  </code>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
