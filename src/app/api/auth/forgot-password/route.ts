import { NextResponse } from "next/server";
import { getAppUrl, isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validation/auth-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json({ ok: true, demoMode: true });
    }

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.resetPasswordForEmail(
        parsed.data.email.toLowerCase(),
        {
          redirectTo: `${getAppUrl()}/auth/callback?next=/conta`,
        }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao solicitar recuperação de senha." },
      { status: 500 }
    );
  }
}
