"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { CityGroup } from "@/types/domain";

interface CityOfferCardProps {
  city: CityGroup;
  onChooseName: (city: CityGroup) => void;
}

export function CityOfferCard({ city, onChooseName }: CityOfferCardProps) {
  const { t } = useLocale();

  return (
    <article className="hud-card flex flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-hud-gold/50">
      <div>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 font-mono text-xs font-extrabold text-hud-gold">
            {city.sigla}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-hud-text">
              {city.cidade}
            </h3>
            <p className="text-xs text-hud-muted">
              {city.estado} ·{" "}
              <span className="font-mono text-hud-gold-soft">
                Zip: {city.zip}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-full bg-hud-blue/10 px-2.5 py-1 text-[11px] font-bold text-hud-blue">
            {t.common.male}{" "}
            <span className="ml-1 font-mono">{city.masculinas}</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-hud-pink/10 px-2.5 py-1 text-[11px] font-bold text-hud-pink">
            {t.common.female}{" "}
            <span className="ml-1 font-mono">{city.femininas}</span>
          </span>
        </div>
      </div>

      <div className="mt-4 border-t border-hud-border pt-3">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] text-hud-muted">{t.common.perItem}</span>
          <span className="font-mono text-xl font-extrabold text-hud-gold">
            {formatUsdFromCents(city.menorPrecoCentavos)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onChooseName(city)}
          className="btn-gold mt-3 w-full cursor-pointer py-2 text-xs"
        >
          {t.catalog.chooseName}
        </button>
      </div>
    </article>
  );
}
