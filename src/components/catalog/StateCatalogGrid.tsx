"use client";

import { MapPin } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { StateGroup } from "@/types/domain";

interface StateCatalogGridProps {
  states: StateGroup[];
  selectedState: string;
  onSelectState: (estado: string) => void;
}

export function StateCatalogGrid({
  states,
  selectedState,
  onSelectState,
}: StateCatalogGridProps) {
  const { t } = useLocale();

  if (states.length === 0) {
    return null;
  }

  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-hud-gold uppercase">
            {t.catalog.exploreLocation}
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-hud-text">
            {t.catalog.statesTitle}
          </h2>
        </div>
        <span className="text-xs text-hud-muted">
          <strong className="font-mono text-hud-text">{states.length}</strong>{" "}
          {t.catalog.statesCountSuffix}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {states.map((st) => {
          const active = selectedState === st.estado;
          const cityLabel =
            st.cidadesCount === 1
              ? t.catalog.offerSingular
              : t.catalog.offerPlural;

          return (
            <button
              key={st.estado}
              type="button"
              onClick={() => onSelectState(active ? "ALL" : st.estado)}
              className={`hud-card cursor-pointer p-3.5 text-left transition hover:-translate-y-0.5 ${
                active
                  ? "border-hud-gold bg-hud-gold/10"
                  : "hover:border-hud-gold/50"
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-base font-extrabold text-hud-gold">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{st.sigla}</span>
              </div>
              <div className="mt-1 truncate text-xs font-semibold text-hud-text">
                {st.estado}
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-hud-muted">
                <span>
                  {st.cidadesCount} {cityLabel}
                </span>
                <span className="font-mono font-semibold text-hud-text">
                  {t.common.fromPrice}{" "}
                  {formatUsdFromCents(st.menorPrecoCentavos)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
