"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { CityGroup, ItemGender } from "@/types/domain";

interface CityNamesPreviewModalProps {
  city: CityGroup | null;
  onClose: () => void;
}

export function CityNamesPreviewModal({
  city,
  onClose,
}: CityNamesPreviewModalProps) {
  const { t } = useLocale();
  const [genderFilter, setGenderFilter] = useState<"all" | ItemGender>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!city) {
    return null;
  }

  const visibleItems = city.itens.filter(
    (item) => genderFilter === "all" || item.genero === genderFilter
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.catalog.namesModalTitle}
    >
      <div className="hud-card-gold w-full max-w-lg p-6">
        <div className="flex items-start justify-between gap-3 border-b border-hud-border pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 font-mono text-xs font-extrabold text-hud-gold">
              {city.sigla}
            </span>
            <div>
              <h2 className="text-base font-bold text-hud-text">
                {city.cidade}
              </h2>
              <p className="text-xs text-hud-muted">
                {city.estado} ·{" "}
                <span className="font-mono text-hud-gold-soft">
                  Zip: {city.zip}
                </span>{" "}
                · {city.total} {t.catalog.namesAvailable}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 p-1.5 text-hud-muted transition hover:border-hud-gold/60 hover:text-hud-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `${t.common.all} (${city.total})` },
              { key: "masculino", label: `${t.common.male} (${city.masculinas})` },
              { key: "feminino", label: `${t.common.female} (${city.femininas})` },
            ] as const
          ).map((tab) => {
            const active = genderFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGenderFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-hud-gold text-[#141007]"
                    : "border border-hud-border bg-hud-surface-2 text-hud-muted hover:text-hud-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
          {visibleItems.map((item) => {
            const isSelected = selectedId === item.id;
            const badgeTone =
              item.genero === "masculino"
                ? "bg-hud-blue/15 text-hud-blue"
                : "bg-hud-pink/15 text-hud-pink";

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 transition ${
                  isSelected
                    ? "border-hud-gold bg-hud-gold/10"
                    : "border-hud-border bg-hud-surface-2"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${badgeTone}`}
                  >
                    {item.nome.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-hud-text">
                    {item.nome}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-hud-gold">
                    {formatUsdFromCents(item.precoCentavos)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-bold transition ${
                      isSelected
                        ? "bg-hud-gold text-[#141007]"
                        : "border border-hud-border bg-hud-surface text-hud-text hover:border-hud-gold/60"
                    }`}
                  >
                    {t.catalog.selectItemCta}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-md border border-hud-gold/30 bg-hud-gold/10 p-3 text-xs text-hud-gold-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t.catalog.paywallNextNotice}</span>
        </div>
      </div>
    </div>
  );
}
