"use client";

import { useLocale } from "@/i18n/LocaleProvider";
import { SUPPORTED_LOCALES } from "@/i18n/types";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-hud-border bg-hud-surface p-1"
      role="group"
      aria-label="Selecionar idioma"
    >
      {SUPPORTED_LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold uppercase transition ${
              active
                ? "bg-hud-gold text-[#161105]"
                : "text-hud-muted hover:text-hud-text"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
