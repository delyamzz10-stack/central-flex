"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { PaymentMethod } from "@/types/domain";

interface CheckoutStepConfirmationProps {
  orderId: string;
  method: PaymentMethod;
  totalCentavos: number;
  onClose: () => void;
}

export function CheckoutStepConfirmation({
  orderId,
  method,
  totalCentavos,
  onClose,
}: CheckoutStepConfirmationProps) {
  const { t } = useLocale();
  const isStripe = method === "stripe";

  return (
    <div className="py-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-hud-green/15 text-hud-green">
        <CheckCircle2 className="h-6 w-6" />
      </div>

      <h3 className="mt-4 text-xl font-bold text-hud-text">
        {isStripe
          ? t.checkout.confirmedStripeTitle
          : t.checkout.confirmedZelleTitle}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-hud-muted">
        {isStripe
          ? t.checkout.confirmedStripeDesc
          : t.checkout.confirmedZelleDesc}
      </p>

      <div className="mx-auto mt-4 inline-flex items-center gap-4 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 font-mono text-xs">
        <span className="text-hud-text">#{orderId.slice(0, 12)}</span>
        <span className="font-bold text-hud-gold">
          {formatUsdFromCents(totalCentavos)}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/minhas-compras"
          onClick={onClose}
          className="btn-gold inline-flex items-center justify-center px-5 py-2.5 text-xs"
        >
          {t.checkout.goToMyOrders}
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2.5 text-xs font-semibold text-hud-text hover:border-hud-gold/60"
        >
          {t.checkout.backToCatalog}
        </button>
      </div>
    </div>
  );
}
