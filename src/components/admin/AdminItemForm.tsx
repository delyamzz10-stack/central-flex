"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Upload,
} from "lucide-react";
import type { AdminItem, ItemGender } from "@/types/domain";

interface AdminItemFormProps {
  onItemCreated: (item: AdminItem) => void;
  onItemsImported: (items: AdminItem[]) => void;
}

export function AdminItemForm({
  onItemCreated,
  onItemsImported,
}: AdminItemFormProps) {
  const [nome, setNome] = useState("");
  const [genero, setGenero] = useState<ItemGender>("feminino");
  const [sigla, setSigla] = useState("");
  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [zip, setZip] = useState("");
  const [precoDolares, setPrecoDolares] = useState("250");
  const [observacaoAdmin, setObservacaoAdmin] = useState("");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          genero,
          sigla,
          estado,
          cidade,
          zip,
          precoDolares: Number(precoDolares),
          observacaoAdmin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Erro ao cadastrar." });
        return;
      }
      onItemCreated(data.item as AdminItem);
      setNome("");
      setObservacaoAdmin("");
      setNotice({ tone: "ok", text: `Item "${data.item.nome}" adicionado.` });
    } catch {
      setNotice({ tone: "error", text: "Erro de rede ao cadastrar item." });
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvUpload(file: File | null) {
    if (!file) return;
    setNotice(null);
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/items/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ tone: "error", text: data.error || "Falha no CSV." });
        return;
      }
      onItemsImported(data.items as AdminItem[]);
      setNotice({
        tone: "ok",
        text: `${data.imported} item(ns) importado(s)${
          data.skipped > 0 ? ` (${data.skipped} ignorado(s))` : ""
        }.`,
      });
    } catch {
      setNotice({ tone: "error", text: "Erro ao enviar CSV." });
    } finally {
      setImporting(false);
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

      <div className="grid gap-4 lg:grid-cols-3">
        <form onSubmit={handleCreate} className="hud-card-gold p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-hud-text">
            Cadastrar unidade no estoque
          </h2>
          <p className="mt-0.5 text-[11px] text-hud-muted">
            O campo Observação interna nunca é exibido aos compradores.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                NOME *
              </label>
              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Aaron"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                GÊNERO *
              </label>
              <select
                value={genero}
                onChange={(e) => setGenero(e.target.value as ItemGender)}
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
              >
                <option value="feminino">Feminino</option>
                <option value="masculino">Masculino</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                PREÇO (USD) *
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={precoDolares}
                onChange={(e) => setPrecoDolares(e.target.value)}
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                SIGLA *
              </label>
              <input
                required
                maxLength={4}
                value={sigla}
                onChange={(e) => setSigla(e.target.value.toUpperCase())}
                placeholder="WA"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text uppercase outline-none focus:border-hud-gold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                ESTADO *
              </label>
              <input
                required
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                placeholder="Washington"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                ZIP *
              </label>
              <input
                required
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="98201"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                CIDADE *
              </label>
              <input
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Greater Seattle Area"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold text-hud-muted uppercase">
                OBS. INTERNA (ADM)
              </label>
              <input
                value={observacaoAdmin}
                onChange={(e) => setObservacaoAdmin(e.target.value)}
                placeholder="Referência privada"
                className="w-full rounded-md border border-hud-border bg-hud-bg px-3 py-2 text-xs text-hud-text outline-none focus:border-hud-gold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold mt-4 inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            <span>Adicionar ao estoque</span>
          </button>
        </form>

        <div className="hud-card flex flex-col justify-between p-5">
          <div>
            <h2 className="text-sm font-bold text-hud-text">Importação CSV</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-hud-muted">
              Colunas aceitas:{" "}
              <span className="font-mono text-hud-gold-soft">
                nome, genero, sigla, estado, cidade, zip, preco, observacao
              </span>
              . Aceita vírgula ou ponto-e-vírgula (até 2 MB).
            </p>
          </div>

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-hud-border bg-hud-bg p-6 text-center transition hover:border-hud-gold/60">
            {importing ? (
              <Loader2 className="h-6 w-6 animate-spin text-hud-gold" />
            ) : (
              <Upload className="h-6 w-6 text-hud-gold" />
            )}
            <span className="mt-2 text-xs font-semibold text-hud-text">
              {importing ? "Importando..." : "Selecionar arquivo .CSV"}
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              disabled={importing}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                e.target.value = "";
                handleCsvUpload(f);
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
