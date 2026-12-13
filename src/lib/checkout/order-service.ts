import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { PaymentMethod } from "@/types/domain";
import { calculatePricing, lookupActiveCoupon } from "./pricing";

export interface ReservedDbItem {
  id: string;
  nome: string;
  cidade: string;
  estado: string;
  zip: string;
  preco_centavos: number;
}

export interface CreatedOrderResult {
  orderId: string;
  items: ReservedDbItem[];
  subtotalCentavos: number;
  descontoCentavos: number;
  totalCentavos: number;
  cupomCodigo: string | null;
}

export async function reserveAndCreateOrder(params: {
  userId: string;
  itemIds: string[];
  couponCode?: string | null;
  method: PaymentMethod;
  reserveMinutes: number;
  initialStatus: "pendente" | "aguardando_aprovacao";
}): Promise<CreatedOrderResult> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    throw new Error("Serviço administrativo Supabase não configurado.");
  }

  const { data: reservedRows, error: reserveError } = await admin.rpc(
    "reserve_items_for_checkout",
    {
      p_item_ids: params.itemIds,
      p_user_id: params.userId,
      p_minutes: params.reserveMinutes,
    }
  );

  if (reserveError || !Array.isArray(reservedRows) || reservedRows.length === 0) {
    throw new Error(
      reserveError?.message ||
        "Um ou mais itens selecionados não estão mais disponíveis."
    );
  }

  const items = reservedRows as ReservedDbItem[];
  const coupon = await lookupActiveCoupon(params.couponCode);
  const pricing = calculatePricing(
    items.map((item) => item.preco_centavos),
    coupon
  );

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: params.userId,
      metodo: params.method,
      cupom_codigo: coupon ? coupon.codigo : null,
      subtotal_centavos: pricing.subtotalCentavos,
      desconto_centavos: pricing.descontoCentavos,
      total_centavos: pricing.totalCentavos,
      status: params.initialStatus,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    await releaseItemsByIds(items.map((i) => i.id));
    throw new Error("Não foi possível registrar o pedido no banco.");
  }

  const orderItemsPayload = items.map((item) => ({
    order_id: order.id,
    item_id: item.id,
    preco_centavos: item.preco_centavos,
  }));

  const { error: linkError } = await admin
    .from("order_items")
    .insert(orderItemsPayload);

  if (linkError) {
    await rollbackOrder(order.id, items.map((i) => i.id));
    throw new Error("Falha ao vincular os itens ao pedido.");
  }

  return {
    orderId: order.id,
    items,
    subtotalCentavos: pricing.subtotalCentavos,
    descontoCentavos: pricing.descontoCentavos,
    totalCentavos: pricing.totalCentavos,
    cupomCodigo: coupon ? coupon.codigo : null,
  };
}

export async function releaseItemsByIds(itemIds: string[]): Promise<void> {
  if (itemIds.length === 0) return;
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin
    .from("items")
    .update({
      status: "disponivel",
      reservado_ate: null,
      reservado_por: null,
    })
    .in("id", itemIds)
    .eq("status", "reservado");
}

export async function rollbackOrder(
  orderId: string,
  itemIds: string[]
): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin
    .from("orders")
    .update({ status: "cancelado" })
    .eq("id", orderId)
    .in("status", ["pendente", "aguardando_aprovacao"]);

  await releaseItemsByIds(itemIds);
}
