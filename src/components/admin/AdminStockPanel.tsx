"use client";

import { useMemo, useState } from "react";
import { Loader2, Search, Trash2 } from "lucide-react";
import { formatUsdFromCents } from "@/lib/format";
import type { AdminItem } from "@/types/domain";
import { AdminItemForm } from "./AdminItemForm";

interface AdminStockPanelProps {
  items: AdminItem[];
  onItemCreated: (item: AdminItem) => void;
  onItemsImported: (items: AdminItem[]) => void;
  onItemDeleted: (id: string) => void;
}

export function AdminStockPanel({
  items,
  onItemCreated,
  onItemsImported,
  onItemDeleted,
}: AdminStockPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus =
        statusFilter === "ALL" || item.status === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        item.nome.toLowerCase().includes(q) ||
        item.cidade.toLowerCase().includes(q) ||
        item.estado.toLowerCase().includes(q) ||
        item.zip.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  async function handleDelete(id: string) {
    setDeleteError("");
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/items?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || "Não foi possível excluir o item.");
        return;
      }
      onItemDeleted(id);
    } catch {
      setDeleteError("Erro de rede ao excluir item.");
    } finally {
      setDeletingId(null);
    }
  }

  const statusCls = (status: AdminItem["status"]) =>
    status === "disponivel"
      ? "bg-hud-green/15 text-hud-green"
      : status === "reservado"
        ? "bg-hud-gold/15 text-hud-gold"
        : "bg-hud-surface-2 text-hud-muted";

  return (
    <div className="space-y-5">
      <AdminItemForm
        onItemCreated={onItemCreated}
        onItemsImported={onItemsImported}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "disponivel", "reservado", "vendido"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-hud-gold text-[#141007]"
                    : "border border-hud-border bg-hud-surface text-hud-muted hover:text-hud-text"
                }`}
              >
                {st === "ALL" ? `Todos (${items.length})` : st}
              </button>
            )
          )}
        </div>

        <div className="relative flex w-full items-center sm:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nome, cidade, estado ou ZIP..."
            className="w-full rounded-md border border-hud-border bg-hud-surface py-2 pl-9 pr-3 text-xs text-hud-text outline-none focus:border-hud-gold"
          />
        </div>
      </div>

      {deleteError && (
        <p className="text-xs font-semibold text-hud-danger">{deleteError}</p>
      )}

      <div className="hud-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-hud-muted">
            Nenhum item encontrado no estoque.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-hud-border text-[10px] tracking-wider text-hud-gold uppercase">
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Gênero</th>
                  <th className="px-4 py-3">Local</th>
                  <th className="px-4 py-3">ZIP</th>
                  <th className="px-4 py-3">Preço</th>
                  <th className="px-4 py-3">Obs. ADM</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 150).map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-hud-border/70 last:border-b-0"
                  >
                    <td className="px-4 py-3 font-semibold text-hud-text">
                      {item.nome}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.genero === "masculino"
                            ? "bg-hud-blue/15 text-hud-blue"
                            : "bg-hud-pink/15 text-hud-pink"
                        }`}
                      >
                        {item.genero}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-hud-muted">
                      {item.cidade}, {item.estado} ({item.sigla})
                    </td>
                    <td className="px-4 py-3 font-mono text-hud-gold-soft">
                      {item.zip}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-hud-gold">
                      {formatUsdFromCents(item.precoCentavos)}
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3 text-hud-muted">
                      {item.observacaoAdmin || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusCls(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.status === "disponivel" ? (
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item.id)}
                          aria-label="Excluir item"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-hud-danger/40 px-2 py-1 text-[11px] font-semibold text-hud-danger hover:bg-hud-danger/10 disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                          <span>Remover</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-hud-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
