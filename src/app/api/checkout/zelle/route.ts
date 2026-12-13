import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  reserveAndCreateOrder,
  rollbackOrder,
} from "@/lib/checkout/order-service";
import {
  calculatePricing,
  lookupActiveCoupon,
  validateReceiptFile,
} from "@/lib/checkout/pricing";
import { DEMO_CATALOG_ITEMS } from "@/lib/data/demo-seed";
import { isDemoMode } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function parseItemIds(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const clean = parsed.filter(
      (x): x is string => typeof x === "string" && x.trim().length > 0
    );
    return Array.from(new Set(clean)).slice(0, 20);
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const { user } = await getCurrentSession();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const itemIds = parseItemIds(formData.get("itemIds"));
    const couponRaw = formData.get("couponCode");
    const couponCode = typeof couponRaw === "string" ? couponRaw : null;
    const receiptEntry = formData.get("receipt");
    const receiptFile = receiptEntry instanceof File ? receiptEntry : null;

    if (itemIds.length === 0) {
      return NextResponse.json(
        { error: "Selecione pelo menos 1 item para continuar." },
        { status: 400 }
      );
    }

    const fileCheck = validateReceiptFile(receiptFile);
    if (!fileCheck.valid || !receiptFile) {
      return NextResponse.json(
        { error: fileCheck.error || "Comprovante inválido." },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      const selected = DEMO_CATALOG_ITEMS.filter((i) => itemIds.includes(i.id));
      if (selected.length !== itemIds.length) {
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

      return NextResponse.json({
        ok: true,
        demoMode: true,
        orderId: `DEMO-Z-${Date.now().toString().slice(-6)}`,
        status: "aguardando_aprovacao",
        totalCentavos: pricing.totalCentavos,
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de armazenamento indisponível." },
        { status: 503 }
      );
    }

    // Reserva estendida (48h) para conferencia manual do comprovante Zelle pelo Admin.
    const created = await reserveAndCreateOrder({
      userId: user.id,
      itemIds,
      couponCode,
      method: "zelle",
      reserveMinutes: 2880,
      initialStatus: "aguardando_aprovacao",
    });

    const storagePath = `${user.id}/${created.orderId}.${fileCheck.extension}`;
    const fileBuffer = Buffer.from(await receiptFile.arrayBuffer());

    const { error: uploadError } = await admin.storage
      .from("comprovantes")
      .upload(storagePath, fileBuffer, {
        contentType: receiptFile.type,
        upsert: true,
      });

    if (uploadError) {
      await rollbackOrder(
        created.orderId,
        created.items.map((i) => i.id)
      );
      return NextResponse.json(
        { error: "Falha ao enviar o comprovante. Tente novamente." },
        { status: 502 }
      );
    }

    await admin
      .from("orders")
      .update({ comprovante_path: storagePath })
      .eq("id", created.orderId);

    return NextResponse.json({
      ok: true,
      orderId: created.orderId,
      status: "aguardando_aprovacao",
      totalCentavos: created.totalCentavos,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao registrar pedido Zelle.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
