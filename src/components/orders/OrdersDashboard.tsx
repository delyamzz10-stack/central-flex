"use client";

import { useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Search, X } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { formatUsdFromCents } from "@/lib/format";
import type { OrderRecord } from "@/types/domain";
import { OrdersTable } from "./OrdersTable";

type StatusFilter = "all" | "paid" | "pending" | "delivered";

interface OrdersDashboardProps {
  orders: OrderRecord[];
  errorMessage?: string | null;
}

export function OrdersDashboard({
  orders,
  errorMessage = null,
}: OrdersDashboardProps) {
  const { t } = useLocale();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const kpis = useMemo(() => {
    const totalOrders = orders.length;
    const paidOrDelivered = orders.filter(
      (o) => o.status === "pago" || o.status === "entregue"
    ).length;
    const investedCents = orders
      .filter((o) => o.status === "pago" || o.status === "entregue")
      .reduce((acc, o) => acc + o.totalCentavos, 0);
    const pendingCount = orders.filter(
      (o) => o.status === "pendente" || o.status === "aguardando_aprovacao"
    ).length;
    return { totalOrders, paidOrDelivered, investedCents, pendingCount };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchFilter =
        filter === "all" ||
        (filter === "paid" && order.status === "pago") ||
        (filter === "delivered" && order.status === "entregue") ||
        (filter === "pending" &&
          (order.status === "pendente" ||
            order.status === "aguardando_aprovacao"));

      if (!matchFilter) return false;
      if (!q) return true;

      const itemsText = order.itens
        .map((i) => `${i.nome} ${i.cidade} ${i.estado} ${i.zip}`)
        .join(" ")
        .toLowerCase();
      return (
        order.id.toLowerCase().includes(q) ||
        itemsText.includes(q) ||
        order.metodo.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  if (errorMessage) {
    return (
      <div className="hud-card mx-auto max-w-lg p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-hud-danger" />
        <p className="mt-3 text-sm font-semibold text-hud-text">
          {errorMessage}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-hud-border bg-hud-surface-2 px-4 py-2 text-xs font-semibold text-hud-text"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.common.retry}</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[11px] font-bold tracking-[0.18em] text-hud-gold uppercase">
        {t.orders.eyebrow}
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
        {t.orders.title}
      </h1>
      <p className="mt-1.5 text-xs text-hud-muted sm:text-sm">
        {t.orders.subtitle}
      </p>

      <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="hud-card p-4">
          <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
            {t.orders.kpiOrders}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-hud-text">
            {kpis.totalOrders}
          </p>
        </div>
        <div className="hud-card p-4">
          <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
            {t.orders.kpiPaid}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-hud-gold">
            {kpis.paidOrDelivered}
          </p>
        </div>
        <div className="hud-card p-4">
          <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
            {t.orders.kpiInvested}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-hud-green">
            {formatUsdFromCents(kpis.investedCents)}
          </p>
        </div>
        <div className="hud-card p-4">
          <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
            {t.orders.kpiPending}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-hud-text">
            {kpis.pendingCount}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: t.orders.filterAll },
              { key: "paid", label: t.orders.filterPaid },
              { key: "pending", label: t.orders.filterPending },
              { key: "delivered", label: t.orders.filterDelivered },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-hud-gold text-[#141007]"
                    : "border border-hud-border bg-hud-surface text-hud-muted hover:text-hud-text"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex w-full items-center sm:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.orders.searchPlaceholder}
            className="w-full rounded-md border border-hud-border bg-hud-surface py-2 pl-9 pr-8 text-xs text-hud-text outline-none transition focus:border-hud-gold"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute right-2.5 cursor-pointer text-hud-muted hover:text-hud-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="hud-card mt-4 overflow-hidden">
        <OrdersTable orders={filtered} />
      </div>
    </div>
  );
}
