"use client";

import type { AdminItem, OrderRecord } from "@/types/domain";

interface AdminKpiStripProps {
  items: AdminItem[];
  orders: OrderRecord[];
}

export function AdminKpiStrip({ items, orders }: AdminKpiStripProps) {
  const availableCount = items.filter((i) => i.status === "disponivel").length;
  const pendingZelle = orders.filter(
    (o) => o.status === "aguardando_aprovacao"
  ).length;
  const paidToDeliver = orders.filter((o) => o.status === "pago").length;
  const deliveredCount = orders.filter((o) => o.status === "entregue").length;

  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div className="hud-card p-4">
        <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
          DISPONÍVEIS NO CATÁLOGO
        </p>
        <p className="mt-1 font-mono text-2xl font-extrabold text-hud-text">
          {availableCount}
        </p>
      </div>

      <div
        className={`hud-card p-4 ${
          pendingZelle > 0 ? "border-hud-gold/60 bg-hud-gold/5" : ""
        }`}
      >
        <p className="text-[11px] font-bold tracking-wider text-hud-gold uppercase">
          ZELLE P/ APROVAR
        </p>
        <p className="mt-1 font-mono text-2xl font-extrabold text-hud-gold">
          {pendingZelle}
        </p>
      </div>

      <div className="hud-card p-4">
        <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
          PAGOS (ENVIAR FORA DO SITE)
        </p>
        <p className="mt-1 font-mono text-2xl font-extrabold text-hud-green">
          {paidToDeliver}
        </p>
      </div>

      <div className="hud-card p-4">
        <p className="text-[11px] font-bold tracking-wider text-hud-muted uppercase">
          ENTREGUES
        </p>
        <p className="mt-1 font-mono text-2xl font-extrabold text-hud-text">
          {deliveredCount}
        </p>
      </div>
    </div>
  );
}
