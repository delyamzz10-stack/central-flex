import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const createItemSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome do item.").max(100),
  genero: z.enum(["masculino", "feminino"]),
  sigla: z.string().trim().min(2, "Informe a sigla (ex.: WA).").max(4),
  estado: z.string().trim().min(2, "Informe o estado.").max(80),
  cidade: z.string().trim().min(2, "Informe a cidade.").max(120),
  zip: z.string().trim().min(3, "Informe o ZIP.").max(20),
  precoDolares: z.coerce.number().positive("O preço deve ser maior que zero."),
  observacaoAdmin: z.string().trim().max(500).optional().default(""),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = createItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados do item inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const precoCentavos = Math.round(d.precoDolares * 100);

    if (guard.demoMode) {
      return NextResponse.json({
        ok: true,
        demoMode: true,
        item: {
          id: `demo-new-${Date.now()}`,
          nome: d.nome,
          genero: d.genero,
          sigla: d.sigla.toUpperCase(),
          estado: d.estado,
          cidade: d.cidade,
          zip: d.zip,
          precoCentavos,
          observacaoAdmin: d.observacaoAdmin,
          status: "disponivel",
          reservadoAte: null,
          criadoEm: new Date().toISOString(),
        },
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de banco indisponível." },
        { status: 503 }
      );
    }

    const { data, error } = await admin
      .from("items")
      .insert({
        nome: d.nome,
        genero: d.genero,
        sigla: d.sigla.toUpperCase(),
        estado: d.estado,
        cidade: d.cidade,
        zip: d.zip,
        preco_centavos: precoCentavos,
        observacao_admin: d.observacaoAdmin,
        status: "disponivel",
      })
      .select(
        "id, nome, genero, sigla, estado, cidade, zip, preco_centavos, observacao_admin, status, reservado_ate, criado_em"
      )
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Não foi possível salvar o item no estoque." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      item: {
        id: data.id,
        nome: data.nome,
        genero: data.genero,
        sigla: data.sigla,
        estado: data.estado,
        cidade: data.cidade,
        zip: data.zip,
        precoCentavos: data.preco_centavos,
        observacaoAdmin: data.observacao_admin ?? "",
        status: data.status,
        reservadoAte: data.reservado_ate ?? null,
        criadoEm: data.criado_em,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao cadastrar item." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "ID do item ausente." }, { status: 400 });
  }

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
    .from("items")
    .delete()
    .eq("id", id)
    .eq("status", "disponivel");

  if (error) {
    return NextResponse.json(
      {
        error:
          "Não foi possível remover este item (ele pode estar vinculado a um pedido).",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
