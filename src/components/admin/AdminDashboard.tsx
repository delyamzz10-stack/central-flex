"use client";

import { useState } from "react";
import {
  AlertCircle,
  ClipboardList,
  Package,
  RefreshCw,
  Tag,
} from "lucide-react";
import type { AdminItem, Coupon, OrderRecord, OrderStatus } from "@/types/domain";
import { AdminCouponsPanel } from "./AdminCouponsPanel";
import { AdminKpiStrip } from "./AdminKpiStrip";
import { AdminOrdersPanel } from "./AdminOrdersPanel";
import { AdminStockPanel } from "./AdminStockPanel";

type AdminTab = "orders" | "stock" | "coupons";

interface AdminDashboardProps {
  initialItems: AdminItem[];
  initialOrders: OrderRecord[];
  initialCoupons: Coupon[];
  errorMessage?: string | null;
}

export function AdminDashboard({
  initialItems,
  initialOrders,
  initialCoupons,
  errorMessage = null,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>("orders");
  const [items, setItems] = useState<AdminItem[]>(initialItems);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);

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
          <span>Tentar novamente</span>
        </button>
      </div>
    );
  }

  function handleOrderUpdated(orderId: string, nextStatus: OrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  }

  const tabs = [
    { key: "orders" as const, label: "Pedidos & Paywall", icon: ClipboardList },
    { key: "stock" as const, label: "Estoque & CSV", icon: Package },
    { key: "coupons" as const, label: "Cupons", icon: Tag },
  ];

  return (
    <div>
      <p className="text-[11px] font-bold tracking-[0.18em] text-hud-gold uppercase">
        ÁREA DO ADMINISTRADOR
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
        Gestão de Estoque &amp; Paywall
      </h1>
      <p className="mt-1.5 text-xs text-hud-muted sm:text-sm">
        Aprove comprovantes Zelle, acompanhe vendas Stripe, gerencie o estoque e
        registre entregas realizadas fora do site.
      </p>

      <div className="mt-6">
        <AdminKpiStrip items={items} orders={orders} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-hud-border pb-4">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-bold transition ${
                active
                  ? "border-hud-gold bg-hud-gold text-[#141007]"
                  : "border-hud-border bg-hud-surface text-hud-muted hover:border-hud-gold/50 hover:text-hud-text"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {tab === "orders" && (
          <AdminOrdersPanel
            orders={orders}
            onOrderUpdated={handleOrderUpdated}
          />
        )}

        {tab === "stock" && (
          <AdminStockPanel
            items={items}
            onItemCreated={(item) => setItems((prev) => [item, ...prev])}
            onItemsImported={(batch) => setItems((prev) => [...batch, ...prev])}
            onItemDeleted={(id) =>
              setItems((prev) => prev.filter((i) => i.id !== id))
            }
          />
        )}

        {tab === "coupons" && (
          <AdminCouponsPanel
            coupons={coupons}
            onCouponCreated={(c) => setCoupons((prev) => [c, ...prev])}
            onCouponToggled={(code, ativo) =>
              setCoupons((prev) =>
                prev.map((c) => (c.codigo === code ? { ...c, ativo } : c))
              )
            }
          />
        )}
      </div>
    </div>
  );
}
