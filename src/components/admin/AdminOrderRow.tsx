"use client";

import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  XCircle,
} from "lucide-react";
import { formatShortDate, formatUsdFromCents } from "@/lib/format";
import type { OrderRecord, OrderStatus } from "@/types/domain";

export type AdminOrderAction =
  | "approve_zelle"
  | "reject_zelle"
  | "mark_delivered";

interface AdminOrderRowProps {
  order: OrderRecord;
  isBusy: boolean;
  isCopied: boolean;
  onCopyContact: (order: OrderRecord) => void;
  onViewReceipt: (orderId: string) => void;
  onAction: (orderId: string, action: AdminOrderAction) => void;
}

function statusBadge(status: OrderStatus) {
  switch (status) {
    case "aguardando_aprovacao":
      return { label: "Aguardando Zelle", cls: "bg-hud-gold/15 text-hud-gold" };
    case "pago":
      return { label: "Pago · Enviar fora", cls: "bg-hud-blue/15 text-hud-blue" };
    case "entregue":
      return { label: "Entregue", cls: "bg-hud-green/15 text-hud-green" };
    case "cancelado":
      return { label: "Cancelado", cls: "bg-hud-danger/15 text-hud-danger" };
    default:
      return { label: "Pendente", cls: "bg-hud-surface-2 text-hud-muted" };
  }
}

export function AdminOrderRow({
  order,
  isBusy,
  isCopied,
  onCopyContact,
  onViewReceipt,
  onAction,
}: AdminOrderRowProps) {
  const badge = statusBadge(order.status);

  return (
    <tr className="border-b border-hud-border/70 last:border-b-0">
      <td className="px-4 py-3.5 align-top">
        <div className="font-mono font-bold text-hud-text">
          #{order.id.slice(0, 8)}
        </div>
        <div className="font-mono text-[11px] text-hud-gold">
          {formatUsdFromCents(order.totalCentavos)}
        </div>
        <div className="text-[11px] text-hud-muted">
          {formatShortDate(order.criadoEm)}
        </div>
      </td>

      <td className="px-4 py-3.5 align-top">
        <div className="font-semibold text-hud-text">
          {order.compradorNome || "Comprador"}
        </div>
        <div className="text-[11px] text-hud-muted">{order.compradorEmail}</div>
        {order.compradorTelefone && (
          <div className="font-mono text-[11px] text-hud-gold-soft">
            {order.compradorTelefone}
          </div>
        )}
        <button
          type="button"
          onClick={() => onCopyContact(order)}
          className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-semibold text-hud-muted hover:text-hud-gold"
        >
          {isCopied ? (
            <Check className="h-3 w-3 text-hud-green" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
          <span>{isCopied ? "Copiado" : "Copiar contato"}</span>
        </button>
      </td>

      <td className="px-4 py-3.5 align-top">
        {order.itens.map((it) => (
          <div key={it.id} className="mb-1 last:mb-0">
            <span className="font-semibold text-hud-text">{it.nome}</span>{" "}
            <span className="text-[11px] text-hud-muted">
              · {it.cidade}, {it.estado} ({it.zip})
            </span>
          </div>
        ))}
      </td>

      <td className="px-4 py-3.5 align-top">
        <span className="rounded-md border border-hud-border bg-hud-surface-2 px-2 py-0.5 font-mono text-[10px] font-bold text-hud-text uppercase">
          {order.metodo}
        </span>
        {order.comprovantePath && (
          <button
            type="button"
            onClick={() => onViewReceipt(order.id)}
            className="mt-1.5 flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-hud-gold hover:text-hud-gold-soft"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Ver comprovante</span>
          </button>
        )}
      </td>

      <td className="px-4 py-3.5 align-top">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}
        >
          {badge.label}
        </span>
      </td>

      <td className="px-4 py-3.5 text-right align-top">
        <div className="inline-flex flex-wrap justify-end gap-1.5">
          {order.status === "aguardando_aprovacao" && (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(order.id, "approve_zelle")}
                className="btn-gold inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 text-[11px]"
              >
                {isBusy && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Aprovar</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(order.id, "reject_zelle")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-hud-danger/40 bg-hud-danger/10 px-2.5 py-1.5 text-[11px] font-semibold text-hud-danger hover:bg-hud-danger/20 disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Recusar</span>
              </button>
            </>
          )}

          {order.status === "pago" && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onAction(order.id, "mark_delivered")}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-hud-green/50 bg-hud-green/10 px-3 py-1.5 text-[11px] font-bold text-hud-green hover:bg-hud-green/20 disabled:opacity-50"
            >
              {isBusy ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>Marcar entregue</span>
            </button>
          )}

          {(order.status === "entregue" || order.status === "cancelado") && (
            <span className="text-[11px] text-hud-muted">Finalizado</span>
          )}
        </div>
      </td>
    </tr>
  );
}
