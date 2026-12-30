"use client";

import { useState } from "react";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import { useStaticSearch } from "fumadocs-core/search/client";

export interface SearchFilterOption {
  label: string;
  value: string;
}

export interface ScopedSearchDialogProps extends SharedProps {
  scopeLabel: string;
  placeholder: string;
  endpoint: string;
  filters?: SearchFilterOption[];
}

export function ScopedSearchDialog({
  scopeLabel,
  placeholder,
  endpoint,
  filters,
  ...props
}: ScopedSearchDialogProps) {
  const [tag, setTag] = useState<string>("all");

  const searchState = useStaticSearch({
    from: endpoint,
    tag: tag === "all" ? undefined : tag,
  });

  const handleSearchChange = (value: string) => {
    // Allow users to type #dns or dns and get matching results
    searchState.onSearchChange(value.replace(/^#+/, ""));
  };

  return (
    <SearchDialog
      search={searchState.search}
      onSearchChange={handleSearchChange}
      isLoading={searchState.isLoading}
      data={searchState.data}
      error={searchState.error}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput placeholder={placeholder} />
          <span className="hidden rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-fd-muted-foreground sm:inline">
            {scopeLabel}
          </span>
          <SearchDialogClose />
        </SearchDialogHeader>

        <SearchDialogList />

        <SearchDialogFooter className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-fd-muted-foreground">Scope:</span>
            <span className="rounded bg-fd-secondary px-1.5 py-0.5 text-[11px] font-semibold text-fd-secondary-foreground">
              {scopeLabel} only
            </span>
            {filters && filters.length > 0 && (
              <div className="ml-2 flex flex-wrap items-center gap-1">
                {filters.map((option) => {
                  const active = tag === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTag(option.value)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                        active
                          ? "bg-fd-primary text-fd-primary-foreground"
                          : "border border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <span className="text-[11px] text-fd-muted-foreground">Index: {endpoint}</span>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
