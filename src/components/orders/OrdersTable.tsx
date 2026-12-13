"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatShortDate, formatUsdFromCents } from "@/lib/format";
import type { OrderRecord, OrderStatus } from "@/types/domain";

interface OrdersTableProps {
  orders: OrderRecord[];
}

export function OrdersTable({ orders }: OrdersTableProps) {
  const { t, locale } = useLocale();
  const dateLocale =
    locale === "en" ? "en-US" : locale === "es" ? "es-ES" : "pt-BR";

  const statusMeta = (status: OrderStatus) => {
    switch (status) {
      case "pago":
        return {
          label: t.orders.statusPaid,
          cls: "bg-hud-blue/15 text-hud-blue",
        };
      case "entregue":
        return {
          label: t.orders.statusDelivered,
          cls: "bg-hud-green/15 text-hud-green",
        };
      case "aguardando_aprovacao":
        return {
          label: t.orders.statusAwaiting,
          cls: "bg-hud-gold/15 text-hud-gold",
        };
      case "cancelado":
        return {
          label: t.orders.statusCancelled,
          cls: "bg-hud-danger/15 text-hud-danger",
        };
      default:
        return {
          label: t.orders.statusPending,
          cls: "bg-hud-surface-2 text-hud-muted",
        };
    }
  };

  if (orders.length === 0) {
    return (
      <div className="p-10 text-center">
        <ShoppingBag className="mx-auto h-7 w-7 text-hud-muted" />
        <p className="mt-3 text-sm font-semibold text-hud-text">
          {t.orders.emptyTitle}
        </p>
        <Link
          href="/ofertas"
          className="mt-3 inline-block text-xs font-bold text-hud-gold hover:text-hud-gold-soft"
        >
          {t.orders.emptyCta}
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-hud-border text-[10px] tracking-wider text-hud-gold uppercase">
            <th className="px-5 py-3">{t.orders.colOrder}</th>
            <th className="px-5 py-3">{t.orders.colItem}</th>
            <th className="px-5 py-3">{t.orders.colLocation}</th>
            <th className="px-5 py-3">{t.orders.colMethod}</th>
            <th className="px-5 py-3">{t.orders.colStatus}</th>
            <th className="px-5 py-3 text-right">{t.orders.colTotal}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const badge = statusMeta(order.status);
            const firstItem = order.itens[0];
            const extraCount = Math.max(0, order.itens.length - 1);

            return (
              <tr
                key={order.id}
                className="border-b border-hud-border/70 last:border-b-0"
              >
                <td className="px-5 py-3.5">
                  <div className="font-mono font-bold text-hud-text">
                    #{order.id.slice(0, 8)}
                  </div>
                  <div className="text-[11px] text-hud-muted">
                    {formatShortDate(order.criadoEm, dateLocale)}
                  </div>
                </td>
                <td className="px-5 py-3.5 font-semibold text-hud-text">
                  {firstItem ? firstItem.nome : "—"}
                  {extraCount > 0 && (
                    <span className="ml-1.5 text-[11px] text-hud-muted">
                      +{extraCount}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-hud-muted">
                  {firstItem ? (
                    <>
                      {firstItem.cidade}, {firstItem.estado} ·{" "}
                      <span className="font-mono text-hud-gold-soft">
                        {firstItem.zip}
                      </span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-md border border-hud-border bg-hud-surface-2 px-2 py-0.5 font-mono text-[10px] font-bold text-hud-text uppercase">
                    {order.metodo}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-hud-gold">
                  {formatUsdFromCents(order.totalCentavos)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
