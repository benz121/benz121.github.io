"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Filter, RotateCcw, Search, Shield } from "lucide-react";
import { OS_LABELS, OS_TAGS, type OsTag } from "@/lib/constants";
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
  const [query, setQuery] = useState<string>("");

  const tactics = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.tactic) set.add(item.tactic);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
      if (selectedOs !== "all" && !item.os.includes(selectedOs)) return false;
      if (selectedTactic !== "all" && item.tactic !== selectedTactic) return false;
      if (q) {
        const hay = [
          item.title,
          item.description,
          item.tactic ?? "",
          item.channel ?? "",
          ...(item.techniqueIds ?? []),
          ...item.tags,
          ...item.os,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, selectedOs, selectedTactic, query]);

  const hasFilters =
    selectedCategory !== "all" ||
    selectedOs !== "all" ||
    selectedTactic !== "all" ||
    query.trim().length > 0;

  function reset() {
    setSelectedCategory("all");
    setSelectedOs("all");
    setSelectedTactic("all");
    setQuery("");
  }

  return (
    <div className="not-prose mt-6 space-y-4">
      <div className="space-y-3 rounded-xl border border-fd-border bg-fd-card/60 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fd-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter artifacts, Event IDs, channels, or technique IDs..."
              aria-label="Filter docs catalog"
              className="w-full rounded-lg border border-fd-border bg-fd-background py-2 pl-9 pr-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none"
            />
          </div>

          <select
            value={selectedTactic}
            onChange={(e) => setSelectedTactic(e.target.value)}
            aria-label="Filter by MITRE tactic"
            className="w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-sm text-fd-foreground focus:outline-none sm:w-auto"
          >
            <option value="all">All MITRE Tactics</option>
            {tactics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground">
            <Filter className="h-3 w-3" />
            Section
          </span>
          {[
            { key: "all", label: "All" },
            { key: "event-logs", label: "Event Logs" },
            { key: "mitre-attack", label: "MITRE Artifacts" },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSelectedCategory(opt.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedCategory === opt.key
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              {opt.label}
            </button>
          ))}

          <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-fd-muted-foreground">
            OS
          </span>
          <button
            type="button"
            onClick={() => setSelectedOs("all")}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
              selectedOs === "all"
                ? "bg-fd-foreground text-fd-background"
                : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
            }`}
          >
            All
          </button>
          {OS_TAGS.map((osKey: OsTag) => (
            <button
              key={osKey}
              type="button"
              onClick={() => setSelectedOs(selectedOs === osKey ? "all" : osKey)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                selectedOs === osKey
                  ? "bg-fd-foreground text-fd-background"
                  : "border border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              {OS_LABELS[osKey]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-fd-muted-foreground">
        <span>
          Showing <strong className="text-fd-foreground">{filtered.length}</strong> of {items.length} guides
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-md border border-fd-border px-2.5 py-1 text-xs font-medium text-fd-foreground hover:bg-fd-accent"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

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
