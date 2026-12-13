"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { OrderRecord, OrderStatus } from "@/types/domain";
import { AdminOrderRow, type AdminOrderAction } from "./AdminOrderRow";

type OrderFilter = "all" | "aguardando_aprovacao" | "pago" | "entregue";

interface AdminOrdersPanelProps {
  orders: OrderRecord[];
  onOrderUpdated: (orderId: string, nextStatus: OrderStatus) => void;
}

export function AdminOrdersPanel({
  orders,
  onOrderUpdated,
}: AdminOrdersPanelProps) {
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  const visibleOrders = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  async function runAction(orderId: string, action: AdminOrderAction) {
    setNotice(null);
    setBusyId(orderId);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Falha na ação." });
        return;
      }
      onOrderUpdated(orderId, data.status as OrderStatus);
      setNotice({
        tone: "ok",
        text:
          action === "approve_zelle"
            ? `Pedido #${orderId.slice(0, 8)} aprovado como Pago.`
            : action === "reject_zelle"
              ? `Pedido #${orderId.slice(0, 8)} recusado e item devolvido ao estoque.`
              : `Pedido #${orderId.slice(0, 8)} marcado como Entregue.`,
      });
    } catch {
      setNotice({ tone: "error", text: "Erro de rede ao atualizar pedido." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleViewReceipt(orderId: string) {
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/receipt`
      );
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Sem comprovante." });
        return;
      }
      if (data.signedUrl) {
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (data.message) {
        setNotice({ tone: "ok", text: data.message });
      }
    } catch {
      setNotice({ tone: "error", text: "Erro ao buscar comprovante." });
    }
  }

  function handleCopyContact(order: OrderRecord) {
    const contact = [
      order.compradorNome,
      order.compradorEmail,
      order.compradorTelefone,
    ]
      .filter(Boolean)
      .join(" | ");
    navigator.clipboard.writeText(contact);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `Todos (${orders.length})` },
            {
              key: "aguardando_aprovacao",
              label: `Zelle p/ aprovar (${orders.filter((o) => o.status === "aguardando_aprovacao").length})`,
            },
            {
              key: "pago",
              label: `Pagos p/ enviar (${orders.filter((o) => o.status === "pago").length})`,
            },
            {
              key: "entregue",
              label: `Entregues (${orders.filter((o) => o.status === "entregue").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab.key
                ? "bg-hud-gold text-[#141007]"
                : "border border-hud-border bg-hud-surface text-hud-muted hover:text-hud-text"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
            notice.tone === "error"
              ? "border-hud-danger/40 bg-hud-danger/10 text-hud-danger"
              : "border-hud-green/40 bg-hud-green/10 text-hud-green"
          }`}
        >
          {notice.tone === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="hud-card overflow-hidden">
        {visibleOrders.length === 0 ? (
          <div className="p-10 text-center text-xs text-hud-muted">
            Nenhum pedido encontrado nesta fila.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-hud-border text-[10px] tracking-wider text-hud-gold uppercase">
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Comprador &amp; Contato</th>
                  <th className="px-4 py-3">Item(ns)</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <AdminOrderRow
                    key={order.id}
                    order={order}
                    isBusy={busyId === order.id}
                    isCopied={copiedId === order.id}
                    onCopyContact={handleCopyContact}
                    onViewReceipt={handleViewReceipt}
                    onAction={runAction}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
