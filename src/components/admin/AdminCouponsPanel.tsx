"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, Tag } from "lucide-react";
import { formatUsdFromCents } from "@/lib/format";
import type { Coupon, CouponType } from "@/types/domain";

interface AdminCouponsPanelProps {
  coupons: Coupon[];
  onCouponCreated: (coupon: Coupon) => void;
  onCouponToggled: (codigo: string, ativo: boolean) => void;
}

export function AdminCouponsPanel({
  coupons,
  onCouponCreated,
  onCouponToggled,
}: AdminCouponsPanelProps) {
  const [codigo, setCodigo] = useState("");
  const [tipo, setTipo] = useState<CouponType>("fixo");
  const [valor, setValor] = useState("10");
  const [saving, setSaving] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, tipo, valor: Number(valor) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Erro ao criar cupom." });
        return;
      }
      onCouponCreated(data.coupon as Coupon);
      setCodigo("");
      setNotice({
        tone: "ok",
        text: `Cupom ${data.coupon.codigo} criado e ativo.`,
      });
    } catch {
      setNotice({ tone: "error", text: "Erro de rede ao criar cupom." });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(coupon: Coupon) {
    setNotice(null);
    setBusyCode(coupon.codigo);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: coupon.codigo, ativo: !coupon.ativo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Erro ao atualizar." });
        return;
      }
      onCouponToggled(coupon.codigo, !coupon.ativo);
    } catch {
      setNotice({ tone: "error", text: "Erro de rede ao atualizar cupom." });
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <div className="space-y-4">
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

      <form onSubmit={handleCreate} className="hud-card-gold p-5">
        <h2 className="text-sm font-bold text-hud-text">Novo cupom</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
              CÓDIGO *
            </label>
            <input
              required
              minLength={3}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              placeholder="PROMO20"
              className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text uppercase outline-none focus:border-hud-gold"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
              TIPO *
            </label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as CouponType)}
              className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
            >
              <option value="fixo">Valor fixo (USD)</option>
              <option value="percentual">Percentual (%)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
              {tipo === "fixo" ? "DESCONTO (USD) *" : "DESCONTO (%) *"}
            </label>
            <input
              required
              type="number"
              min="1"
              max={tipo === "percentual" ? 100 : undefined}
              step={tipo === "fixo" ? "0.01" : "1"}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text outline-none focus:border-hud-gold"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-1.5 py-2 text-xs"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>Criar cupom</span>
            </button>
          </div>
        </div>
      </form>

      <div className="hud-card overflow-hidden">
        {coupons.length === 0 ? (
          <div className="p-8 text-center text-xs text-hud-muted">
            Nenhum cupom cadastrado.
          </div>
        ) : (
          <div className="divide-y divide-hud-border">
            {coupons.map((coupon) => (
              <div
                key={coupon.codigo}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <Tag className="h-4 w-4 text-hud-gold" />
                  <span className="font-mono font-bold text-hud-text">
                    {coupon.codigo}
                  </span>
                  <span className="font-mono text-hud-gold">
                    {coupon.tipo === "percentual"
                      ? `-${coupon.valor}%`
                      : `-${formatUsdFromCents(coupon.valor)}`}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      coupon.ativo
                        ? "bg-hud-green/15 text-hud-green"
                        : "bg-hud-surface-2 text-hud-muted"
                    }`}
                  >
                    {coupon.ativo ? "Ativo" : "Inativo"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={busyCode === coupon.codigo}
                  onClick={() => handleToggle(coupon)}
                  className="cursor-pointer rounded-md border border-hud-border bg-hud-surface-2 px-3 py-1.5 text-[11px] font-semibold text-hud-text hover:border-hud-gold/60 disabled:opacity-50"
                >
                  {coupon.ativo ? "Desativar" : "Ativar"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
