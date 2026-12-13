"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import type { CityGroup } from "@/types/domain";

export type QtyGender = "masculino" | "feminino" | "misto";

interface QuantitySelectorProps {
  city: CityGroup;
  gender: QtyGender;
  count: number;
  onGenderChange: (gender: QtyGender) => void;
  onCountChange: (count: number) => void;
}

export function QuantitySelector({
  city,
  gender,
  count,
  onGenderChange,
  onCountChange,
}: QuantitySelectorProps) {
  const { t } = useLocale();
  const maxForGender =
    gender === "masculino"
      ? city.masculinas
      : gender === "feminino"
        ? city.femininas
        : city.total;

  const clamped = Math.min(count, Math.max(1, maxForGender));

  return (
    <div className="space-y-3 rounded-md border border-hud-border bg-hud-surface-2 p-4">
      <div>
        <p className="mb-2 text-[10px] font-bold tracking-wider text-hud-muted uppercase">
          {t.checkout.genderLabel}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              {
                key: "masculino",
                label: `${t.common.male} (${city.masculinas})`,
                disabled: city.masculinas === 0,
              },
              {
                key: "feminino",
                label: `${t.common.female} (${city.femininas})`,
                disabled: city.femininas === 0,
              },
              {
                key: "misto",
                label: `${t.checkout.mixed} (${city.total})`,
                disabled: city.total === 0,
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              disabled={opt.disabled}
              onClick={() => onGenderChange(opt.key)}
              className={`cursor-pointer rounded-md border px-2.5 py-2 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                gender === opt.key
                  ? "border-hud-gold bg-hud-gold/15 text-hud-gold"
                  : "border-hud-border bg-hud-bg text-hud-muted hover:text-hud-text"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
          {t.checkout.quantityLabel}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onCountChange(Math.max(1, clamped - 1))}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-hud-border bg-hud-bg text-hud-text hover:border-hud-gold/60"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-8 text-center font-mono text-sm font-bold text-hud-text">
            {clamped}
          </span>
          <button
            type="button"
            onClick={() =>
              onCountChange(Math.min(Math.min(20, maxForGender), clamped + 1))
            }
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-hud-border bg-hud-bg text-hud-text hover:border-hud-gold/60"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
