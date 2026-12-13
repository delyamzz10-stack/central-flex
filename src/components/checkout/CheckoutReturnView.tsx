"use client";

import Link from "next/link";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";

export type ReturnVisualState = "paid" | "pending_webhook" | "canceled";

interface CheckoutReturnViewProps {
  orderId: string;
  state: ReturnVisualState;
  totalCentavos: number | null;
}

export function CheckoutReturnView({
  orderId,
  state,
  totalCentavos,
}: CheckoutReturnViewProps) {
  const { t } = useLocale();

  const config =
    state === "paid"
      ? {
          icon: CheckCircle2,
          tone: "bg-hud-green/15 text-hud-green",
          title: t.checkout.confirmedStripeTitle,
          desc: t.checkout.confirmedStripeDesc,
        }
      : state === "canceled"
        ? {
            icon: XCircle,
            tone: "bg-hud-danger/15 text-hud-danger",
            title: t.checkout.canceledTitle,
            desc: t.checkout.canceledDesc,
          }
        : {
            icon: Clock,
            tone: "bg-hud-gold/15 text-hud-gold",
            title: t.checkout.pendingWebhookTitle,
            desc: t.checkout.pendingWebhookDesc,
          };

  const Icon = config.icon;

  return (
    <div className="hud-card-gold mx-auto w-full max-w-lg p-8 text-center">
      <div
        className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${config.tone}`}
      >
        <Icon className="h-6 w-6" />
      </div>

      <h1 className="mt-4 text-2xl font-bold text-hud-text">{config.title}</h1>
      <p className="mt-2 text-xs leading-relaxed text-hud-muted">
        {config.desc}
      </p>

      {(orderId || totalCentavos !== null) && (
        <div className="mx-auto mt-5 inline-flex items-center gap-4 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 font-mono text-xs">
          {orderId && (
            <span className="text-hud-text">#{orderId.slice(0, 12)}</span>
          )}
          {totalCentavos !== null && (
            <span className="font-bold text-hud-gold">
              {formatUsdFromCents(totalCentavos)}
            </span>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {state === "pending_webhook" && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2.5 text-xs font-semibold text-hud-text hover:border-hud-gold/60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.common.retry}</span>
          </button>
        )}

        <Link
          href="/minhas-compras"
          className="btn-gold inline-flex items-center justify-center px-5 py-2.5 text-xs"
        >
          {t.checkout.goToMyOrders}
        </Link>

        <Link
          href="/ofertas"
          className="inline-flex items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2.5 text-xs font-semibold text-hud-text hover:border-hud-gold/60"
        >
          {t.checkout.backToCatalog}
        </Link>
      </div>
    </div>
  );
}
