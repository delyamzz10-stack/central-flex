import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  if (guard.demoMode) {
    return NextResponse.json({
      ok: true,
      demoMode: true,
      message:
        "No modo produção, este botão gera uma URL temporária assinada (60s) para abrir o comprovante privado salvo no bucket 'comprovantes' do Supabase.",
    });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Serviço de armazenamento indisponível." },
      { status: 503 }
    );
  }

  const { data: order } = await admin
    .from("orders")
    .select("comprovante_path")
    .eq("id", id)
    .maybeSingle();

  if (!order?.comprovante_path) {
    return NextResponse.json(
      { error: "Nenhum comprovante anexado a este pedido." },
      { status: 404 }
    );
  }

  // Pilar 4: URL assinada de curta duracao (60s) em bucket privado.
  const { data, error } = await admin.storage
    .from("comprovantes")
    .createSignedUrl(order.comprovante_path, 60);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Não foi possível gerar link temporário para o comprovante." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, signedUrl: data.signedUrl });
}
