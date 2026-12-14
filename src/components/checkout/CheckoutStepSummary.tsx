"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { CatalogItem, CityGroup, Coupon, ItemGender } from "@/types/domain";
import { CouponInputBox } from "./CouponInputBox";
import { QuantitySelector, type QtyGender } from "./QuantitySelector";

export type SelectionMode = "name" | "qty";
export type { QtyGender };

interface CheckoutStepSummaryProps {
  city: CityGroup;
  mode: SelectionMode;
  selectedIds: string[];
  qtyGender: QtyGender;
  qtyCount: number;
  selectedItems: CatalogItem[];
  coupon: Coupon | null;
  subtotalCentavos: number;
  descontoCentavos: number;
  totalCentavos: number;
  onModeChange: (mode: SelectionMode) => void;
  onToggleId: (id: string) => void;
  onQtyGenderChange: (g: QtyGender) => void;
  onQtyCountChange: (n: number) => void;
  onApplyCoupon: (code: string) => Promise<string | null>;
  onClearCoupon: () => void;
  onContinue: () => void;
}

export function CheckoutStepSummary({
  city,
  mode,
  selectedIds,
  qtyGender,
  qtyCount,
  selectedItems,
  coupon,
  subtotalCentavos,
  descontoCentavos,
  totalCentavos,
  onModeChange,
  onToggleId,
  onQtyGenderChange,
  onQtyCountChange,
  onApplyCoupon,
  onClearCoupon,
  onContinue,
}: CheckoutStepSummaryProps) {
  const { t } = useLocale();
  const [genderFilter, setGenderFilter] = useState<"all" | ItemGender>("all");

  const visibleNames = city.itens.filter(
    (item) => genderFilter === "all" || item.genero === genderFilter
  );

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        {(
          [
            { key: "name", label: t.checkout.tabByName },
            { key: "qty", label: t.checkout.tabByQty },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onModeChange(tab.key)}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-bold transition ${
              mode === tab.key
                ? "border-hud-gold bg-hud-gold/10 text-hud-gold"
                : "border-hud-border bg-hud-surface-2 text-hud-muted hover:text-hud-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "name" ? (
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: `${t.common.all} (${city.total})` },
                {
                  key: "masculino",
                  label: `${t.common.male} (${city.masculinas})`,
                },
                {
                  key: "feminino",
                  label: `${t.common.female} (${city.femininas})`,
                },
              ] as const
            ).map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => setGenderFilter(g.key)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  genderFilter === g.key
                    ? "bg-hud-gold text-[#04201c]"
                    : "border border-hud-border bg-hud-surface-2 text-hud-muted hover:text-hud-text"
                }`}
              >
                {g.label}
              </button>
            ))}
            <span className="ml-auto font-mono text-[11px] text-hud-gold">
              {selectedIds.length} {t.checkout.selectedCount}
            </span>
          </div>

          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {visibleNames.map((item) => {
              const picked = selectedIds.includes(item.id);
              const badgeCls =
                item.genero === "masculino"
                  ? "bg-hud-blue/15 text-hud-blue"
                  : "bg-hud-pink/15 text-hud-pink";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleId(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-left transition ${
                    picked
                      ? "border-hud-gold bg-hud-gold/10"
                      : "border-hud-border bg-hud-surface-2 hover:border-hud-gold/40"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${badgeCls}`}
                    >
                      {item.nome.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-xs font-semibold text-hud-text">
                      {item.nome}
                    </span>
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-hud-gold">
                      {formatUsdFromCents(item.precoCentavos)}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        picked
                          ? "border-hud-gold bg-hud-gold text-[#04201c]"
                          : "border-hud-border bg-hud-bg text-transparent"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <QuantitySelector
          city={city}
          gender={qtyGender}
          count={qtyCount}
          onGenderChange={onQtyGenderChange}
          onCountChange={onQtyCountChange}
        />
      )}

      <CouponInputBox
        coupon={coupon}
        onApply={onApplyCoupon}
        onClear={onClearCoupon}
      />

      <div className="space-y-1.5 border-t border-hud-border pt-3 text-xs">
        <div className="flex justify-between text-hud-muted">
          <span>
            {t.checkout.subtotal} ({selectedItems.length})
          </span>
          <span className="font-mono">
            {formatUsdFromCents(subtotalCentavos)}
          </span>
        </div>
        {descontoCentavos > 0 && (
          <div className="flex justify-between text-hud-green">
            <span>{t.checkout.discount}</span>
            <span className="font-mono">
              -{formatUsdFromCents(descontoCentavos)}
            </span>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-hud-border pt-2">
          <span className="font-bold text-hud-text">{t.checkout.total}</span>
          <span className="font-mono text-xl font-extrabold text-hud-gold">
            {formatUsdFromCents(totalCentavos)}
          </span>
        </div>
      </div>

      <button
        type="button"
        disabled={selectedItems.length === 0}
        onClick={onContinue}
        className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-xs"
      >
        <span>{t.checkout.continuePayment}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
