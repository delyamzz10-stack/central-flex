import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { releaseItemsByIds } from "@/lib/checkout/order-service";
import { getStripeClient } from "@/lib/stripe/client";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

async function findOrderItemIds(orderId: string): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from("order_items")
    .select("item_id")
    .eq("order_id", orderId);

  return (data ?? []).map((row) => row.item_id as string);
}

async function handleSessionCompleted(session: Stripe.Checkout.Session) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const orderId = session.metadata?.order_id;
  if (!orderId) return;

  const { data: order } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) return;

  // Guarda de idempotencia: eventos duplicados da Stripe sao ignorados com seguranca.
  if (order.status === "pago" || order.status === "entregue") {
    return;
  }

  await admin
    .from("orders")
    .update({ status: "pago", stripe_session_id: session.id })
    .eq("id", order.id);

  const itemIds = await findOrderItemIds(order.id);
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
}

async function handleSessionExpired(session: Stripe.Checkout.Session) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const orderId = session.metadata?.order_id;
  if (!orderId) return;

  const { data: order } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.status !== "pendente") {
    return;
  }

  await admin
    .from("orders")
    .update({ status: "cancelado" })
    .eq("id", order.id);

  const itemIds = await findOrderItemIds(order.id);
  await releaseItemsByIds(itemIds);
}

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Webhook Stripe não configurado." },
      { status: 503 }
    );
  }

  // Pilar 3: ler SEMPRE o corpo bruto (rawBody) para validar a assinatura HMAC.
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Cabeçalho stripe-signature ausente." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: "Assinatura do webhook inválida." },
      { status: 400 }
    );
  }

  try {
    if (event.type === "checkout.session.completed") {
      await handleSessionCompleted(
        event.data.object as Stripe.Checkout.Session
      );
    } else if (event.type === "checkout.session.expired") {
      await handleSessionExpired(event.data.object as Stripe.Checkout.Session);
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno ao processar evento Stripe." },
      { status: 500 }
    );
  }
}
