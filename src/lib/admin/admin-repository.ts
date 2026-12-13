import { DEMO_CATALOG_ITEMS } from "@/lib/data/demo-seed";
import { isDemoMode } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AdminItem, Coupon, OrderRecord } from "@/types/domain";

export interface AdminDashboardData {
  items: AdminItem[];
  orders: OrderRecord[];
  coupons: Coupon[];
  error: string | null;
}

function buildDemoAdminData(): AdminDashboardData {
  const items: AdminItem[] = DEMO_CATALOG_ITEMS.map((item) => ({
    ...item,
    observacaoAdmin: "Ref. interna demo",
    reservadoAte: null,
    criadoEm: "2026-12-13T12:00:00.000Z",
  }));

  const orders: OrderRecord[] = [
    {
      id: "CF-1043",
      userId: "demo-buyer-002",
      compradorNome: "Bianca Souza",
      compradorEmail: "bianca.souza@outlook.com",
      compradorTelefone: "+1 (614) 555-0148",
      metodo: "zelle",
      comprovantePath: "demo/comprovante-1043.png",
      cupomCodigo: null,
      subtotalCentavos: 25000,
      descontoCentavos: 0,
      totalCentavos: 25000,
      status: "aguardando_aprovacao",
      criadoEm: "2026-12-13T14:20:00.000Z",
      itens: [
        {
          id: "demo-ord-item-1",
          nome: "Olivia",
          cidade: "Toledo",
          estado: "Ohio",
          zip: "43460",
          precoCentavos: 25000,
        },
      ],
    },
    {
      id: "CF-1042",
      userId: "demo-buyer-001",
      compradorNome: "Rafael Mendes",
      compradorEmail: "rafael.mendes@gmail.com",
      compradorTelefone: "+1 (407) 555-0194",
      metodo: "stripe",
      comprovantePath: "",
      cupomCodigo: "BEMVINDO10",
      subtotalCentavos: 25000,
      descontoCentavos: 1000,
      totalCentavos: 24000,
      status: "pago",
      criadoEm: "2026-12-12T19:05:00.000Z",
      itens: [
        {
          id: "demo-ord-item-2",
          nome: "Aaron",
          cidade: "Greater Seattle Area",
          estado: "Washington",
          zip: "98201",
          precoCentavos: 25000,
        },
      ],
    },
    {
      id: "CF-1041",
      userId: "demo-buyer-003",
      compradorNome: "Mateus Lima",
      compradorEmail: "mateus.lima@proton.me",
      compradorTelefone: "+1 (203) 555-0122",
      metodo: "stripe",
      comprovantePath: "",
      cupomCodigo: null,
      subtotalCentavos: 25000,
      descontoCentavos: 0,
      totalCentavos: 25000,
      status: "entregue",
      criadoEm: "2026-12-10T16:40:00.000Z",
      itens: [
        {
          id: "demo-ord-item-3",
          nome: "Elena",
          cidade: "Hartford & New Haven",
          estado: "Connecticut",
          zip: "06473",
          precoCentavos: 25000,
        },
      ],
    },
  ];

  const coupons: Coupon[] = [
    { codigo: "BEMVINDO10", tipo: "fixo", valor: 1000, ativo: true },
    { codigo: "VIP15", tipo: "percentual", valor: 15, ativo: true },
  ];

  return { items, orders, coupons, error: null };
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  if (isDemoMode()) {
    return buildDemoAdminData();
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      items: [],
      orders: [],
      coupons: [],
      error: "Chave administrativa do Supabase não configurada.",
    };
  }

  const [itemsRes, ordersRes, couponsRes] = await Promise.all([
    admin
      .from("items")
      .select(
        "id, nome, genero, sigla, estado, cidade, zip, preco_centavos, observacao_admin, status, reservado_ate, criado_em"
      )
      .order("criado_em", { ascending: false })
      .limit(500),
    admin
      .from("orders")
      .select(
        `
        id, user_id, metodo, comprovante_path, cupom_codigo,
        subtotal_centavos, desconto_centavos, total_centavos, status, criado_em,
        profiles ( nome, email, telefone ),
        order_items (
          preco_centavos,
          items ( id, nome, cidade, estado, zip )
        )
      `
      )
      .order("criado_em", { ascending: false })
      .limit(200),
    admin
      .from("coupons")
      .select("codigo, tipo, valor, ativo")
      .order("criado_em", { ascending: false }),
  ]);

  if (itemsRes.error || ordersRes.error || couponsRes.error) {
    return {
      items: [],
      orders: [],
      coupons: [],
      error: "Erro ao consultar dados administrativos no banco.",
    };
  }

  const items: AdminItem[] = (itemsRes.data ?? []).map((row) => ({
    id: row.id,
    nome: row.nome,
    genero: row.genero === "masculino" ? "masculino" : "feminino",
    sigla: row.sigla,
    estado: row.estado,
    cidade: row.cidade,
    zip: row.zip,
    precoCentavos: row.preco_centavos,
    observacaoAdmin: row.observacao_admin ?? "",
    status: row.status,
    reservadoAte: row.reservado_ate ?? null,
    criadoEm: row.criado_em,
  }));

  const orders: OrderRecord[] = (ordersRes.data ?? []).map((row) => {
    const profileRaw = Array.isArray(row.profiles)
      ? row.profiles[0]
      : row.profiles;
    const rawOrderItems = (row.order_items ?? []) as Array<{
      preco_centavos: number;
      items:
        | { id: string; nome: string; cidade: string; estado: string; zip: string }
        | Array<{ id: string; nome: string; cidade: string; estado: string; zip: string }>
        | null;
    }>;

    return {
      id: row.id,
      userId: row.user_id,
      compradorNome: profileRaw?.nome ?? "Comprador",
      compradorEmail: profileRaw?.email ?? "",
      compradorTelefone: profileRaw?.telefone ?? "",
      metodo: row.metodo === "zelle" ? "zelle" : "stripe",
      comprovantePath: row.comprovante_path ?? "",
      cupomCodigo: row.cupom_codigo ?? null,
      subtotalCentavos: row.subtotal_centavos,
      descontoCentavos: row.desconto_centavos,
      totalCentavos: row.total_centavos,
      status: row.status,
      criadoEm: row.criado_em,
      itens: rawOrderItems
        .map((entry) => {
          const it = Array.isArray(entry.items) ? entry.items[0] : entry.items;
          if (!it) return null;
          return {
            id: it.id,
            nome: it.nome,
            cidade: it.cidade,
            estado: it.estado,
            zip: it.zip,
            precoCentavos: entry.preco_centavos,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    };
  });

  const coupons: Coupon[] = (couponsRes.data ?? []).map((row) => ({
    codigo: row.codigo,
    tipo: row.tipo === "percentual" ? "percentual" : "fixo",
    valor: row.valor,
    ativo: Boolean(row.ativo),
  }));

  return { items, orders, coupons, error: null };
}
