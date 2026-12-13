"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import {
  groupCitiesByState,
  groupItemsByCity,
} from "@/lib/data/catalog-grouping";
import type { CatalogItem, CityGroup } from "@/types/domain";
import {
  CatalogFiltersBar,
  type CatalogSortKey,
} from "./CatalogFiltersBar";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";
import { CityOfferCard } from "./CityOfferCard";
import { StateCatalogGrid } from "./StateCatalogGrid";

interface CatalogBrowserProps {
  items: CatalogItem[];
  zelleRecipientName: string;
  zelleRecipientContact: string;
  errorMessage?: string | null;
}

export function CatalogBrowser({
  items,
  zelleRecipientName,
  zelleRecipientContact,
  errorMessage = null,
}: CatalogBrowserProps) {
  const { t } = useLocale();
  const [selectedState, setSelectedState] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<CatalogSortKey>("most");
  const [activeCity, setActiveCity] = useState<CityGroup | null>(null);

  const allCities = useMemo(() => groupItemsByCity(items), [items]);
  const allStates = useMemo(() => groupCitiesByState(allCities), [allCities]);
  const stateNames = useMemo(
    () => allStates.map((s) => s.estado).sort((a, b) => a.localeCompare(b)),
    [allStates]
  );

  const filteredCities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allCities.filter((city) => {
      const matchState =
        selectedState === "ALL" || city.estado === selectedState;
      const matchSearch =
        !q ||
        city.cidade.toLowerCase().includes(q) ||
        city.estado.toLowerCase().includes(q) ||
        city.sigla.toLowerCase().includes(q) ||
        city.zip.toLowerCase().includes(q);
      return matchState && matchSearch;
    });

    if (sortBy === "most") {
      return [...list].sort((a, b) => b.total - a.total);
    }
    if (sortBy === "lowest_price") {
      return [...list].sort(
        (a, b) => a.menorPrecoCentavos - b.menorPrecoCentavos
      );
    }
    return [...list].sort(
      (a, b) =>
        a.estado.localeCompare(b.estado) || a.cidade.localeCompare(b.cidade)
    );
  }, [allCities, selectedState, searchQuery, sortBy]);

  const sections = useMemo(() => {
    const map = new Map<string, CityGroup[]>();
    for (const city of filteredCities) {
      const group = map.get(city.estado) ?? [];
      group.push(city);
      map.set(city.estado, group);
    }
    return Array.from(map.entries());
  }, [filteredCities]);

  const totalVisibleUnits = useMemo(
    () => filteredCities.reduce((sum, city) => sum + city.total, 0),
    [filteredCities]
  );

  const hasFilters = selectedState !== "ALL" || searchQuery.trim().length > 0;

  if (errorMessage) {
    return (
      <div className="hud-card mx-auto max-w-lg p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-hud-danger" />
        <p className="mt-3 text-sm font-semibold text-hud-text">
          {errorMessage}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 text-xs font-semibold text-hud-text transition hover:border-hud-gold/60"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.common.retry}</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-hud-gold uppercase">
            {t.catalog.eyebrow}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
            {t.catalog.titlePrefix}{" "}
            <span className="text-hud-gold">{t.catalog.titleHighlight}</span>
          </h1>
          <p className="mt-1.5 text-xs text-hud-muted sm:text-sm">
            {t.catalog.subtitle}
          </p>
        </div>

        <div className="rounded-md border border-hud-border bg-hud-surface px-3.5 py-2 text-xs">
          <strong className="font-mono text-sm text-hud-gold">
            {totalVisibleUnits}
          </strong>{" "}
          <span className="text-hud-muted">{t.catalog.availableNow}</span>
        </div>
      </div>

      <div className="mt-6">
        <CatalogFiltersBar
          states={stateNames}
          selectedState={selectedState}
          searchQuery={searchQuery}
          sortBy={sortBy}
          onStateChange={setSelectedState}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
        />
      </div>

      <StateCatalogGrid
        states={allStates}
        selectedState={selectedState}
        onSelectState={setSelectedState}
      />

      {allStates.length > 0 && (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedState("ALL")}
            className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              selectedState === "ALL"
                ? "bg-hud-gold text-[#141007]"
                : "border border-hud-border bg-hud-surface text-hud-muted hover:text-hud-text"
            }`}
          >
            {t.common.all} · {allCities.length}
          </button>
          {allStates.map((st) => {
            const active = selectedState === st.estado;
            return (
              <button
                key={st.estado}
                type="button"
                onClick={() => setSelectedState(active ? "ALL" : st.estado)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-hud-gold text-[#141007]"
                    : "border border-hud-border bg-hud-surface text-hud-muted hover:text-hud-text"
                }`}
              >
                {st.estado} · {st.cidadesCount}
              </button>
            );
          })}
        </div>
      )}

      {sections.length === 0 ? (
        <div className="hud-card mt-6 p-10 text-center">
          <p className="text-sm font-semibold text-hud-text">
            {hasFilters ? t.catalog.emptyFiltered : t.catalog.emptyCatalog}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedState("ALL");
                setSearchQuery("");
              }}
              className="mt-4 cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 text-xs font-semibold text-hud-text transition hover:border-hud-gold/60"
            >
              {t.catalog.clearFilters}
            </button>
          )}
        </div>
      ) : (
        sections.map(([estadoName, cities]) => (
          <section key={estadoName} className="mt-8">
            <div className="mb-3 flex items-center gap-2 border-b border-hud-border pb-2">
              <span className="text-xs font-extrabold tracking-[0.14em] text-hud-gold uppercase">
                {estadoName}
              </span>
              <span className="text-xs text-hud-muted">
                {cities.length}{" "}
                {cities.length === 1
                  ? t.catalog.citySingular
                  : t.catalog.cityPlural}
              </span>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {cities.map((city) => (
                <CityOfferCard
                  key={`${city.sigla}-${city.cidade}-${city.zip}`}
                  city={city}
                  onChooseName={setActiveCity}
                />
              ))}
            </div>
          </section>
        ))
      )}

      <div className="hud-card mt-10 flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-hud-gold" />
          <div>
            <p className="text-sm font-bold text-hud-text">
              {t.catalog.trustTitle}
            </p>
            <p className="text-xs text-hud-muted">{t.catalog.trustDesc}</p>
          </div>
        </div>
        <Link
          href="/como-funciona"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-hud-gold transition hover:text-hud-gold-soft"
        >
          <span>{t.catalog.trustCta}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <CheckoutModal
        city={activeCity}
        zelleRecipientName={zelleRecipientName}
        zelleRecipientContact={zelleRecipientContact}
        onClose={() => setActiveCity(null)}
      />
    </div>
  );
}
