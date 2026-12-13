import { NextResponse } from "next/server";
import { parseItemsCsv } from "@/lib/admin/csv-parser";
import { requireAdminApi } from "@/lib/admin/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");
    const file = fileEntry instanceof File ? fileEntry : null;

    if (!file || file.size === 0) {
      return NextResponse.json(
        { error: "Selecione um arquivo CSV válido." },
        { status: 400 }
      );
    }
    if (file.size > MAX_CSV_BYTES) {
      return NextResponse.json(
        { error: "O arquivo CSV deve ter no máximo 2 MB." },
        { status: 400 }
      );
    }

    const rawText = await file.text();
    const { rows, skipped } = parseItemsCsv(rawText);

    if (rows.length === 0) {
      return NextResponse.json(
        {
          error:
            "Nenhuma linha válida encontrada. Verifique as colunas obrigatórias: nome, estado, cidade.",
        },
        { status: 400 }
      );
    }

    if (guard.demoMode) {
      const demoItems = rows.map((r, idx) => ({
        id: `demo-csv-${Date.now()}-${idx}`,
        ...r,
        status: "disponivel" as const,
        reservadoAte: null,
        criadoEm: new Date().toISOString(),
      }));
      return NextResponse.json({
        ok: true,
        demoMode: true,
        imported: demoItems.length,
        skipped,
        items: demoItems,
      });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Serviço de banco indisponível." },
        { status: 503 }
      );
    }

    const payload = rows.map((r) => ({
      nome: r.nome,
      genero: r.genero,
      sigla: r.sigla,
      estado: r.estado,
      cidade: r.cidade,
      zip: r.zip,
      preco_centavos: r.precoCentavos,
      observacao_admin: r.observacaoAdmin,
      status: "disponivel",
    }));

    const { data, error } = await admin
      .from("items")
      .insert(payload)
      .select(
        "id, nome, genero, sigla, estado, cidade, zip, preco_centavos, observacao_admin, status, reservado_ate, criado_em"
      );

    if (error) {
      return NextResponse.json(
        { error: "Erro ao importar itens do CSV para o banco." },
        { status: 500 }
      );
    }

    const items = (data ?? []).map((row) => ({
      id: row.id,
      nome: row.nome,
      genero: row.genero,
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

    return NextResponse.json({
      ok: true,
      imported: items.length,
      skipped,
      items,
    });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao processar o CSV." },
      { status: 500 }
    );
  }
}
