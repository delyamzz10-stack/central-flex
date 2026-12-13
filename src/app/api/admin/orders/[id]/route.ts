import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { releaseItemsByIds } from "@/lib/checkout/order-service";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const orderActionSchema = z.object({
  action: z.enum(["approve_zelle", "reject_zelle", "mark_delivered"]),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = orderActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
    }

    const { action } = parsed.data;
    const nextStatus =
      action === "approve_zelle"
        ? "pago"
        : action === "reject_zelle"
          ? "cancelado"
          : "entregue";

    if (guard.demoMode) {
      return NextResponse.json({
        ok: true,
        demoMode: true,
        orderId: id,
        status: nextStatus,
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de banco indisponível." },
        { status: 503 }
      );
    }

    const { data: order } = await admin
      .from("orders")
      .select("id, status")
      .eq("id", id)
      .maybeSingle();

    if (!order) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const { data: orderItems } = await admin
      .from("order_items")
      .select("item_id")
      .eq("order_id", id);
    const itemIds = (orderItems ?? []).map((r) => r.item_id as string);

    if (action === "approve_zelle") {
      if (order.status !== "aguardando_aprovacao") {
        return NextResponse.json(
          { error: "Este pedido não está aguardando aprovação Zelle." },
          { status: 409 }
        );
      }
      await admin.from("orders").update({ status: "pago" }).eq("id", id);
      if (itemIds.length > 0) {
        await admin
          .from("items")
          .update({
            status: "vendido",
            reservado_ate: null,
            reservado_por: null,
          })
          .in("id", itemIds);
      }
    } else if (action === "reject_zelle") {
      if (order.status !== "aguardando_aprovacao") {
        return NextResponse.json(
          { error: "Somente pedidos aguardando aprovação podem ser recusados." },
          { status: 409 }
        );
      }
      await admin.from("orders").update({ status: "cancelado" }).eq("id", id);
      await releaseItemsByIds(itemIds);
    } else if (action === "mark_delivered") {
      if (order.status !== "pago") {
        return NextResponse.json(
          { error: "Somente pedidos pagos podem ser marcados como entregues." },
          { status: 409 }
        );
      }
      await admin.from("orders").update({ status: "entregue" }).eq("id", id);
    }

    return NextResponse.json({ ok: true, orderId: id, status: nextStatus });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao atualizar pedido." },
      { status: 500 }
    );
  }
}
