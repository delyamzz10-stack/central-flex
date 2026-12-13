import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const createCouponSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(3, "O código deve ter ao menos 3 caracteres.")
    .max(32),
  tipo: z.enum(["fixo", "percentual"]),
  valor: z.coerce.number().positive("O valor deve ser maior que zero."),
});

const toggleCouponSchema = z.object({
  codigo: z.string().trim().min(3),
  ativo: z.boolean(),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados de cupom inválidos." },
        { status: 400 }
      );
    }

    const codigo = parsed.data.codigo.toUpperCase().replace(/\s+/g, "");
    const { tipo, valor } = parsed.data;

    if (tipo === "percentual" && valor > 100) {
      return NextResponse.json(
        { error: "Desconto percentual não pode ultrapassar 100%." },
        { status: 400 }
      );
    }

    const storedValor =
      tipo === "fixo" ? Math.round(valor * 100) : Math.round(valor);

    if (guard.demoMode) {
      return NextResponse.json({
        ok: true,
        demoMode: true,
        coupon: { codigo, tipo, valor: storedValor, ativo: true },
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de banco indisponível." },
        { status: 503 }
      );
    }

    const { error } = await admin.from("coupons").insert({
      codigo,
      tipo,
      valor: storedValor,
      ativo: true,
    });

    if (error) {
      return NextResponse.json(
        { error: "Não foi possível criar o cupom (código pode já existir)." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      ok: true,
      coupon: { codigo, tipo, valor: storedValor, ativo: true },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao criar cupom." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = toggleCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const codigo = parsed.data.codigo.toUpperCase();
    if (guard.demoMode) {
      return NextResponse.json({ ok: true, demoMode: true });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de banco indisponível." },
        { status: 503 }
      );
    }

    const { error } = await admin
      .from("coupons")
      .update({ ativo: parsed.data.ativo })
      .eq("codigo", codigo);

    if (error) {
      return NextResponse.json(
        { error: "Erro ao atualizar status do cupom." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao atualizar cupom." },
      { status: 500 }
    );
  }
}
