"use client";

import { Search, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";

export type CatalogSortKey = "most" | "lowest_price" | "name_az";

interface CatalogFiltersBarProps {
  states: string[];
  selectedState: string;
  searchQuery: string;
  sortBy: CatalogSortKey;
  onStateChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: CatalogSortKey) => void;
}

export function CatalogFiltersBar({
  states,
  selectedState,
  searchQuery,
  sortBy,
  onStateChange,
  onSearchChange,
  onSortChange,
}: CatalogFiltersBarProps) {
  const { t } = useLocale();

  return (
    <div className="hud-card grid gap-3 p-4 sm:grid-cols-3">
      <div>
        <label className="mb-1.5 block text-[10px] font-bold tracking-[0.12em] text-hud-muted uppercase">
          {t.catalog.stateLabel}
        </label>
        <select
          value={selectedState}
          onChange={(e) => onStateChange(e.target.value)}
          className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none transition focus:border-hud-gold"
        >
          <option value="ALL">{t.catalog.allStates}</option>
          {states.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] font-bold tracking-[0.12em] text-hud-muted uppercase">
          {t.catalog.cityLabel}
        </label>
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.catalog.cityPlaceholder}
            className="w-full rounded-md border border-hud-border bg-hud-bg py-2 pl-9 pr-8 text-xs text-hud-text outline-none transition focus:border-hud-gold"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Limpar busca"
              className="absolute right-2.5 cursor-pointer text-hud-muted transition hover:text-hud-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] font-bold tracking-[0.12em] text-hud-muted uppercase">
          {t.catalog.sortLabel}
        </label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as CatalogSortKey)}
          className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none transition focus:border-hud-gold"
        >
          <option value="most">{t.catalog.sortMost}</option>
          <option value="lowest_price">{t.catalog.sortLowestPrice}</option>
          <option value="name_az">{t.catalog.sortNameAZ}</option>
        </select>
      </div>
    </div>
  );
}
