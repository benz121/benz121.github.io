"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpDown, Check, ChevronDown, RotateCcw, X } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterGroupConfig {
  id: string;
  label: string;
  value: string;
  allLabel: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  kind?: "filter" | "sort";
}

export function filterButtonClass(active: boolean): string {
  return `inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-fd-primary/30 sm:text-sm ${
    active
      ? "border-fd-primary/50 bg-fd-primary/10 text-fd-primary"
      : "border-fd-border bg-fd-card text-fd-foreground hover:bg-fd-accent"
  }`;
}

export function filterChipClass(active: boolean): string {
  return `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition whitespace-nowrap ${
    active
      ? "border-fd-primary bg-fd-primary text-fd-primary-foreground"
      : "border-fd-border bg-fd-card text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
  }`;
}

interface FilterDropdownProps {
  group: FilterGroupConfig;
  openId: string | null;
  setOpenId: (id: string | null) => void;
}

function FilterDropdown({ group, openId, setOpenId }: FilterDropdownProps) {
  const isOpen = openId === group.id;
  const isSort = group.kind === "sort";
  const selected = group.options.find((opt) => opt.value === group.value);
  const isActive = !isSort && group.value !== "all";
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenId(null);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenId(null);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setOpenId]);

  const triggerText = isSort
    ? selected?.label ?? group.allLabel
    : isActive && selected
      ? `${group.label}: ${selected.label}`
      : group.label;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={isSort ? `Sort by ${triggerText}` : `Filter by ${group.label}`}
        onClick={() => setOpenId(isOpen ? null : group.id)}
        className={filterButtonClass(isActive)}
      >
        {isSort && <ArrowUpDown className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />}
        <span className="max-w-[10rem] truncate sm:max-w-[14rem]">{triggerText}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={group.label}
          className="absolute left-0 z-30 mt-1.5 max-h-64 min-w-[11.5rem] max-w-[16rem] overflow-y-auto rounded-xl border border-fd-border bg-fd-popover p-1 text-fd-popover-foreground shadow-lg"
        >
          {!isSort && (
            <button
              type="button"
              role="option"
              aria-selected={group.value === "all"}
              onClick={() => {
                group.onChange("all");
                setOpenId(null);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition sm:text-sm ${
                group.value === "all"
                  ? "bg-fd-primary/10 font-medium text-fd-primary"
                  : "text-fd-foreground hover:bg-fd-accent"
              }`}
            >
              <span className="truncate">{group.allLabel}</span>
              {group.value === "all" && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            </button>
          )}

          {group.options.map((opt) => {
            const selectedOpt = group.value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selectedOpt}
                onClick={() => {
                  group.onChange(opt.value);
                  setOpenId(null);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition sm:text-sm ${
                  selectedOpt
                    ? "bg-fd-primary/10 font-medium text-fd-primary"
                    : "text-fd-foreground hover:bg-fd-accent"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  {typeof opt.count === "number" && (
                    <span className="text-[11px] text-fd-muted-foreground">{opt.count}</span>
                  )}
                  {selectedOpt && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface FilterBarProps {
  groups: FilterGroupConfig[];
  resultCount: number;
  resultLabel: string;
  onReset: () => void;
}

export function FilterBar({ groups, resultCount, resultLabel, onReset }: FilterBarProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const activeFilters = groups.filter((g) => g.kind !== "sort" && g.value !== "all");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {groups.map((group) => (
            <FilterDropdown
              key={group.id}
              group={group}
              openId={openId}
              setOpenId={setOpenId}
            />
          ))}
        </div>

        <span className="text-xs font-medium text-fd-muted-foreground">
          {resultCount} {resultCount === 1 ? resultLabel : `${resultLabel}s`}
        </span>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map((group) => {
            const selected = group.options.find((o) => o.value === group.value);
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => group.onChange("all")}
                className={filterChipClass(true)}
              >
                <span>{selected?.label ?? group.value}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            );
          })}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-fd-muted-foreground transition hover:text-fd-foreground"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
