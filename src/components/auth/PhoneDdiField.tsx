"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Phone } from "lucide-react";
import {
  COUNTRY_DIAL_CODES,
  DEFAULT_COUNTRY_ISO,
  getCountryByIso,
  normalizeCountryIso,
} from "@/lib/phone/country-codes";

interface PhoneDdiFieldProps {
  label: string;
  placeholder: string;
  initialCountryIso?: string | null;
  phoneValue: string;
  onPhoneChange: (value: string) => void;
  onDialCodeChange: (dialCode: string) => void;
}

export function PhoneDdiField({
  label,
  placeholder,
  initialCountryIso = null,
  phoneValue,
  onPhoneChange,
  onDialCodeChange,
}: PhoneDdiFieldProps) {
  const resolvedInitialIso = normalizeCountryIso(initialCountryIso);
  const [countryIso, setCountryIso] = useState(
    resolvedInitialIso ?? DEFAULT_COUNTRY_ISO
  );
  const [detectingCountry, setDetectingCountry] = useState(!resolvedInitialIso);
  const userPickedCountryRef = useRef(false);

  const selectedCountry = getCountryByIso(countryIso);

  useEffect(() => {
    onDialCodeChange(selectedCountry.dialCode);
  }, [selectedCountry.dialCode, onDialCodeChange]);

  useEffect(() => {
    if (resolvedInitialIso) return;

    let cancelled = false;

    async function detectCountry() {
      try {
        const res = await fetch("/api/geo", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            countryIso?: string;
            detected?: boolean;
          };
          const iso = normalizeCountryIso(data.countryIso);
          if (
            !cancelled &&
            !userPickedCountryRef.current &&
            data.detected &&
            iso
          ) {
            setCountryIso(iso);
            return;
          }
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          const fallbackRes = await fetch("https://api.country.is/", {
            signal: controller.signal,
            cache: "no-store",
          });
          if (fallbackRes.ok) {
            const fallbackData = (await fallbackRes.json()) as {
              country?: string;
            };
            const fallbackIso = normalizeCountryIso(fallbackData.country);
            if (!cancelled && !userPickedCountryRef.current && fallbackIso) {
              setCountryIso(fallbackIso);
            }
          }
        } finally {
          clearTimeout(timer);
        }
      } catch {
        // Mantem o padrao caso nao seja possivel detectar
      } finally {
        if (!cancelled) {
          setDetectingCountry(false);
        }
      }
    }

    detectCountry();
    return () => {
      cancelled = true;
    };
  }, [resolvedInitialIso]);

  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
        {label}
      </label>
      <div className="flex gap-2">
        <div className="relative flex shrink-0 items-center rounded-md border border-hud-border bg-hud-bg px-2.5 py-2.5 transition focus-within:border-hud-gold hover:border-hud-gold/60">
          <span className="pointer-events-none flex items-center gap-1.5 font-mono text-xs text-hud-text">
            <span className="font-bold text-hud-gold">
              {selectedCountry.iso}
            </span>
            <span>{selectedCountry.dialCode}</span>
            {detectingCountry ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-hud-muted" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-hud-muted" />
            )}
          </span>
          <select
            value={selectedCountry.iso}
            onChange={(e) => {
              userPickedCountryRef.current = true;
              setDetectingCountry(false);
              setCountryIso(e.target.value);
            }}
            aria-label="Código do país"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {COUNTRY_DIAL_CODES.map((country) => (
              <option
                key={country.iso}
                value={country.iso}
                className="bg-hud-bg text-hud-text"
              >
                {country.name} ({country.dialCode})
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex flex-1 items-center">
          <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
          <input
            type="tel"
            value={phoneValue}
            onChange={(e) => onPhoneChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-md border border-hud-border bg-hud-bg py-2.5 pl-10 pr-3 text-xs text-hud-text outline-none transition focus:border-hud-gold"
          />
        </div>
      </div>
    </div>
  );
}
