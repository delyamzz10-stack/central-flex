import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth/session";
import {
  reserveAndCreateOrder,
  rollbackOrder,
} from "@/lib/checkout/order-service";
import { calculatePricing, lookupActiveCoupon } from "@/lib/checkout/pricing";
import { DEMO_CATALOG_ITEMS } from "@/lib/data/demo-seed";
import { getAppUrl, isDemoMode } from "@/lib/env";
import { getStripeClient } from "@/lib/stripe/client";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const stripeCheckoutSchema = z.object({
  itemIds: z
    .array(z.string().min(1))
    .min(1, "Selecione pelo menos 1 item.")
    .max(20, "Limite máximo de 20 itens por pedido."),
  couponCode: z.string().trim().max(40).optional().nullable(),
});

export async function POST(request: Request) {
  const { user } = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = stripeCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const uniqueIds = Array.from(new Set(parsed.data.itemIds));
    const couponCode = parsed.data.couponCode ?? null;

    if (isDemoMode()) {
      const selected = DEMO_CATALOG_ITEMS.filter((i) =>
        uniqueIds.includes(i.id)
      );
      if (selected.length !== uniqueIds.length) {
        return NextResponse.json(
          { error: "Um ou mais itens selecionados não foram encontrados." },
          { status: 409 }
        );
      }

      const coupon = await lookupActiveCoupon(couponCode);
      const pricing = calculatePricing(
        selected.map((i) => i.precoCentavos),
        coupon
      );
      const demoOrderId = `DEMO-${Date.now().toString().slice(-6)}`;

      return NextResponse.json({
        ok: true,
        demoMode: true,
        orderId: demoOrderId,
        totalCentavos: pricing.totalCentavos,
        checkoutUrl: `/checkout/retorno?orderId=${encodeURIComponent(
          demoOrderId
        )}&method=stripe&demo=1&total=${pricing.totalCentavos}`,
      });
    }

    const stripe = getStripeClient();
    const admin = createSupabaseAdminClient();
    if (!stripe || !admin) {
      return NextResponse.json(
        {
          error:
            "Gateway Stripe não configurado neste ambiente. Utilize Zelle ou contate o administrador.",
        },
        { status: 503 }
      );
    }

    const created = await reserveAndCreateOrder({
      userId: user.id,
      itemIds: uniqueIds,
      couponCode,
      method: "stripe",
      reserveMinutes: 10,
      initialStatus: "pendente",
    });

    try {
      const appUrl = getAppUrl();
      const summaryLabel =
        created.items.length === 1
          ? `${created.items[0].nome} · ${created.items[0].cidade}, ${created.items[0].estado}`
          : `${created.items.length} unidades (${created.items[0].cidade}, ${created.items[0].estado})`;

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: user.email,
        metadata: {
          order_id: created.orderId,
          user_id: user.id,
        },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: created.totalCentavos,
              product_data: {
                name: summaryLabel,
                description: created.cupomCodigo
                  ? `Pedido #${created.orderId.slice(0, 8)} · Cupom ${created.cupomCodigo}`
                  : `Pedido #${created.orderId.slice(0, 8)}`,
              },
            },
          },
        ],
        success_url: `${appUrl}/checkout/retorno?orderId=${encodeURIComponent(
          created.orderId
        )}&method=stripe`,
        cancel_url: `${appUrl}/checkout/retorno?orderId=${encodeURIComponent(
          created.orderId
        )}&canceled=1`,
      });

      await admin
        .from("orders")
        .update({ stripe_session_id: session.id })
        .eq("id", created.orderId);

      return NextResponse.json({
        ok: true,
        orderId: created.orderId,
        totalCentavos: created.totalCentavos,
        checkoutUrl: session.url,
      });
    } catch {
      await rollbackOrder(
        created.orderId,
        created.items.map((i) => i.id)
      );
      return NextResponse.json(
        { error: "Não foi possível iniciar a sessão de pagamento Stripe." },
        { status: 502 }
      );
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao processar checkout Stripe.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
