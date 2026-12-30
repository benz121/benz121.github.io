"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, RotateCcw, Shield } from "lucide-react";
import { OS_LABELS, type OsTag } from "@/lib/constants";
import { OsBadge } from "@/components/article-meta";
import { FilterBar, type FilterGroupConfig } from "@/components/filter-bar";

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

  const sectionOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({
        value,
        label: value === "event-logs" ? "Event Logs" : value === "mitre-attack" ? "MITRE ATT&CK" : value,
        count,
      }));
  }, [items]);

  const tactics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      if (item.tactic) counts.set(item.tactic, (counts.get(item.tactic) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
  }, [items]);

  const availableOs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const os of item.os) counts.set(os, (counts.get(os) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: OS_LABELS[value as OsTag] ?? value, count }));
  }, [items]);

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const tag of item.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([value, count]) => ({ value, label: value, count }));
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

  function reset() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTactic("all");
    setSelectedTag("all");
  }

  const filterGroups: FilterGroupConfig[] = [
    {
      id: "section",
      label: "Section",
      value: selectedCategory,
      allLabel: "All sections",
      options: sectionOptions,
      onChange: setSelectedCategory,
    },
    {
      id: "tactic",
      label: "Tactic",
      value: selectedTactic,
      allLabel: "All tactics",
      options: tactics,
      onChange: setSelectedTactic,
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
  ];

  return (
    <div className="not-prose mt-8 space-y-4">
      <FilterBar
        groups={filterGroups}
        resultCount={filtered.length}
        resultLabel="guide"
        onReset={reset}
      />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-fd-border bg-fd-card/40 px-6 py-12 text-center">
          <p className="text-sm font-medium text-fd-foreground">No guides match those filters.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-medium text-fd-primary-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </button>
        </div>
      ) : (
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
      )}
    </div>
  );
}
