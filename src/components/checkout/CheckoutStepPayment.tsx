"use client";

import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { CatalogItem, PaymentMethod } from "@/types/domain";

interface CheckoutStepPaymentProps {
  selectedItems: CatalogItem[];
  totalCentavos: number;
  method: PaymentMethod;
  receiptFile: File | null;
  zelleRecipientName: string;
  zelleRecipientContact: string;
  submitting: boolean;
  error: string;
  onMethodChange: (method: PaymentMethod) => void;
  onReceiptChange: (file: File | null) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function CheckoutStepPayment({
  selectedItems,
  totalCentavos,
  method,
  receiptFile,
  zelleRecipientName,
  zelleRecipientContact,
  submitting,
  error,
  onMethodChange,
  onReceiptChange,
  onBack,
  onSubmit,
}: CheckoutStepPaymentProps) {
  const { t } = useLocale();
  const canSubmit =
    !submitting && (method === "stripe" || Boolean(receiptFile));

  return (
    <div className="mt-4 space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-hud-danger/40 bg-hud-danger/10 p-3 text-xs text-hud-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => onMethodChange("stripe")}
          className={`flex w-full cursor-pointer items-start gap-3 rounded-md border p-3.5 text-left transition ${
            method === "stripe"
              ? "border-hud-gold bg-hud-gold/10"
              : "border-hud-border bg-hud-surface-2 hover:border-hud-gold/40"
          }`}
        >
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-hud-gold" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-xs text-hud-text">
                {t.checkout.stripeTitle}
              </strong>
              <span className="rounded-full bg-hud-green/15 px-2 py-0.5 text-[10px] font-bold text-hud-green">
                {t.checkout.stripeBadge}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-hud-muted">
              {t.checkout.stripeDesc}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onMethodChange("zelle")}
          className={`flex w-full cursor-pointer items-start gap-3 rounded-md border p-3.5 text-left transition ${
            method === "zelle"
              ? "border-hud-gold bg-hud-gold/10"
              : "border-hud-border bg-hud-surface-2 hover:border-hud-gold/40"
          }`}
        >
          <Upload className="mt-0.5 h-4 w-4 shrink-0 text-hud-gold" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-xs text-hud-text">
                {t.checkout.zelleTitle}
              </strong>
              <span className="rounded-full bg-hud-gold/15 px-2 py-0.5 text-[10px] font-bold text-hud-gold">
                {t.checkout.zelleBadge}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-hud-muted">
              {t.checkout.zelleDesc}
            </p>
          </div>
        </button>
      </div>

      {method === "zelle" && (
        <div className="space-y-3 rounded-md border border-hud-border bg-hud-surface-2 p-4">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-hud-gold uppercase">
              {t.checkout.zelleRecipientLabel}
            </p>
            <p className="mt-1 text-xs font-semibold text-hud-text">
              {zelleRecipientName || "Definido no .env.local do cliente"}
            </p>
            <p className="font-mono text-xs text-hud-gold-soft">
              {zelleRecipientContact || "NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT"}
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-hud-muted uppercase">
              {t.checkout.zelleReceiptLabel}
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border border-dashed border-hud-border bg-hud-bg px-3.5 py-3 text-xs transition hover:border-hud-gold/60">
              <span className="flex items-center gap-2 truncate text-hud-text">
                <FileText className="h-4 w-4 shrink-0 text-hud-gold" />
                <span className="truncate">
                  {receiptFile ? receiptFile.name : t.checkout.zelleReceiptHint}
                </span>
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) =>
                  onReceiptChange(e.target.files?.[0] ?? null)
                }
              />
            </label>
          </div>
        </div>
      )}

      <div className="rounded-md border border-hud-border bg-hud-bg p-3 text-[11px] text-hud-muted">
        <div className="flex items-center justify-between pb-2 text-xs text-hud-text">
          <span>
            {selectedItems.length}{" "}
            {selectedItems.length === 1 ? "item" : "itens"}
          </span>
          <span className="font-mono font-extrabold text-hud-gold">
            {formatUsdFromCents(totalCentavos)}
          </span>
        </div>
        <div className="space-y-1 border-t border-hud-border pt-2">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-hud-green" />
            <span>{t.checkout.noCardStored}</span>
          </p>
          <p>{t.checkout.manualDeliveryNotice}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={submitting}
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2.5 text-xs font-semibold text-hud-text hover:border-hud-gold/50 disabled:opacity-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.common.back}</span>
        </button>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSubmit}
          className="btn-gold inline-flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-xs"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Lock className="h-4 w-4" />
          )}
          <span>
            {submitting
              ? t.checkout.processing
              : `${t.checkout.finishAndPay} ${formatUsdFromCents(totalCentavos)}`}
          </span>
        </button>
      </div>
    </div>
  );
}
