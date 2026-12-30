import Link from "next/link";
import { OS_LABELS, type OsTag } from "@/lib/constants";
import { Calendar, Clock, Hash, Monitor, Shield, Tag } from "lucide-react";

interface OsBadgeProps {
  os: string;
}

export function OsBadge({ os }: OsBadgeProps) {
  const key = os.toLowerCase() as OsTag;
  const label = OS_LABELS[key] ?? os;
  const colorClass =
    key === "windows"
      ? "badge-windows"
      : key === "linux"
        ? "badge-linux"
        : key === "macos"
          ? "badge-macos"
          : key === "cloud"
            ? "badge-cloud"
            : "badge-multi";

  return (
    <span className={`badge-os ${colorClass}`}>
      <Monitor className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}

interface ArticleMetaProps {
  os: string[];
  tags: string[];
  category?: string;
  tactic?: string;
  techniqueIds?: string[];
  channel?: string;
  date?: string;
  updated?: string;
  readingTime?: string;
  author?: string;
  variant?: "card" | "inline";
  tagHrefPrefix?: "/docs" | "/blog";
}

export function ArticleMeta({
  os,
  tags,
  category,
  tactic,
  techniqueIds,
  channel,
  date,
  updated,
  readingTime,
  author,
  variant = "card",
  tagHrefPrefix,
}: ArticleMetaProps) {
  const containerClass =
    variant === "inline"
      ? "mt-4 flex flex-col gap-2.5 text-sm"
      : "mb-6 flex flex-col gap-3 rounded-xl border border-fd-border bg-fd-card/60 p-4 text-sm";

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center gap-2">
        {os.map((item) => (
          <OsBadge key={item} os={item} />
        ))}
        {category && (
          <span className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-secondary px-2 py-0.5 text-xs font-medium text-fd-secondary-foreground">
            <Shield className="h-3 w-3" aria-hidden="true" />
            {category}
          </span>
        )}
        {tactic && (
          <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-300">
            {tactic}
          </span>
        )}
        {techniqueIds?.map((id) => (
          <code
            key={id}
            className="rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 text-xs font-mono text-fd-foreground"
          >
            {id}
          </code>
        ))}
      </div>

      {(channel || date || updated || readingTime || author) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fd-muted-foreground">
          {channel && (
            <span className="inline-flex items-center gap-1 font-mono text-fd-foreground/85">
              <Hash className="h-3 w-3" aria-hidden="true" />
              {channel}
            </span>
          )}
          {date && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {date}
            </span>
          )}
          {!date && updated && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              Updated {updated}
            </span>
          )}
          {readingTime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {readingTime}
            </span>
          )}
          {author && <span>By {author}</span>}
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag className="h-3 w-3 text-fd-muted-foreground" aria-hidden="true" />
          {tags.map((tag) =>
            tagHrefPrefix ? (
              <Link
                key={tag}
                href={`${tagHrefPrefix}?tag=${encodeURIComponent(tag)}`}
                className="rounded-full bg-fd-muted px-2.5 py-0.5 text-[11px] font-medium text-fd-muted-foreground transition hover:bg-fd-accent hover:text-fd-foreground"
              >
                {tag}
              </Link>
            ) : (
              <span
                key={tag}
                className="rounded-full bg-fd-muted px-2.5 py-0.5 text-[11px] font-medium text-fd-muted-foreground"
              >
                {tag}
              </span>
            )
          )}
        </div>
      )}
    </div>
  );
}
