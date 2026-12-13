"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Tag } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import type { Coupon } from "@/types/domain";

interface CouponInputBoxProps {
  coupon: Coupon | null;
  onApply: (code: string) => Promise<string | null>;
  onClear: () => void;
}

export function CouponInputBox({
  coupon,
  onApply,
  onClear,
}: CouponInputBoxProps) {
  const { t } = useLocale();
  const [input, setInput] = useState(coupon?.codigo ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleApply() {
    setError("");
    if (!input.trim()) return;
    setLoading(true);
    const err = await onApply(input);
    if (err) setError(err);
    setLoading(false);
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex flex-1 items-center">
          <Tag className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-hud-muted" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder={t.checkout.couponPlaceholder}
            className="w-full rounded-md border border-hud-border bg-hud-bg py-2 pl-9 pr-3 font-mono text-xs text-hud-text uppercase outline-none focus:border-hud-gold"
          />
        </div>
        {coupon ? (
          <button
            type="button"
            onClick={() => {
              onClear();
              setInput("");
              setError("");
            }}
            className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 px-3 py-2 text-xs font-semibold text-hud-muted hover:text-hud-text"
          >
            {t.common.cancel}
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleApply}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 text-xs font-bold text-hud-text transition hover:border-hud-gold/60 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{t.checkout.applyCoupon}</span>
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-hud-danger">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{error}</span>
        </p>
      )}
      {coupon && (
        <p className="mt-1.5 text-[11px] font-semibold text-hud-green">
          {t.checkout.couponApplied}: {coupon.codigo}
        </p>
      )}
    </div>
  );
}
