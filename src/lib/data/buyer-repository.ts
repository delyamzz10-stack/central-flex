import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CatalogItem, OrderRecord } from "@/types/domain";
import { DEMO_CATALOG_ITEMS, getDemoOrdersForUser } from "./demo-seed";

export interface CatalogResult {
  items: CatalogItem[];
  error: string | null;
}

export interface OrdersResult {
  orders: OrderRecord[];
  error: string | null;
}

export async function fetchBuyerCatalog(): Promise<CatalogResult> {
  if (isDemoMode()) {
    return { items: DEMO_CATALOG_ITEMS, error: null };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: [], error: "Serviço de catálogo indisponível." };
  }

  const { data, error } = await supabase
    .from("catalog_items")
    .select("id, nome, genero, sigla, estado, cidade, zip, preco_centavos")
    .order("estado", { ascending: true })
    .order("cidade", { ascending: true })
    .order("nome", { ascending: true });

  if (error) {
    return { items: [], error: "Não foi possível carregar o catálogo agora." };
  }

  const items: CatalogItem[] = (data ?? []).map((row) => ({
    id: row.id,
    nome: row.nome,
    genero: row.genero === "masculino" ? "masculino" : "feminino",
    sigla: row.sigla,
    estado: row.estado,
    cidade: row.cidade,
    zip: row.zip,
    precoCentavos: row.preco_centavos,
    status: "disponivel",
  }));

  return { items, error: null };
}

interface RawOrderItemRow {
  preco_centavos: number;
  items:
    | {
        id: string;
        nome: string;
        cidade: string;
        estado: string;
        zip: string;
      }
    | Array<{
        id: string;
        nome: string;
        cidade: string;
        estado: string;
        zip: string;
      }>
    | null;
}

export async function fetchBuyerOrders(userId: string): Promise<OrdersResult> {
  if (isDemoMode()) {
    return { orders: getDemoOrdersForUser(userId), error: null };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { orders: [], error: "Serviço de pedidos indisponível." };
  }

  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id, user_id, metodo, comprovante_path, cupom_codigo,
      subtotal_centavos, desconto_centavos, total_centavos, status, criado_em,
      order_items (
        preco_centavos,
        items ( id, nome, cidade, estado, zip )
      )
    `
    )
    .eq("user_id", userId)
    .order("criado_em", { ascending: false });

  if (error) {
    return { orders: [], error: "Não foi possível carregar suas compras." };
  }

  const orders: OrderRecord[] = (data ?? []).map((row) => {
    const rawItems = (row.order_items ?? []) as RawOrderItemRow[];
    const parsedItems = rawItems
      .map((entry) => {
        const item = Array.isArray(entry.items) ? entry.items[0] : entry.items;
        if (!item) return null;
        return {
          id: item.id,
          nome: item.nome,
          cidade: item.cidade,
          estado: item.estado,
          zip: item.zip,
          precoCentavos: entry.preco_centavos,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      id: row.id,
      userId: row.user_id,
      metodo: row.metodo === "zelle" ? "zelle" : "stripe",
      comprovantePath: row.comprovante_path ?? "",
      cupomCodigo: row.cupom_codigo ?? null,
      subtotalCentavos: row.subtotal_centavos,
      descontoCentavos: row.desconto_centavos,
      totalCentavos: row.total_centavos,
      status: row.status,
      criadoEm: row.criado_em,
      itens: parsedItems,
    };
  });

  return { orders, error: null };
}
