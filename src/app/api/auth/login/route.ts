import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE } from "@/lib/auth/demo-session";
import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/auth-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um e-mail e senha válidos." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isDemoMode()) {
      const response = NextResponse.json({
        ok: true,
        demoMode: true,
        redirectTo: "/ofertas",
      });
      response.cookies.set(DEMO_ROLE_COOKIE, "comprador", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
      return response;
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Serviço de autenticação indisponível." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password,
    });

    if (error || !data.user) {
      const msg = error?.message.toLowerCase() ?? "";
      if (msg.includes("email not confirmed")) {
        return NextResponse.json(
          {
            error:
              "Confirme seu e-mail pelo link enviado na caixa de entrada antes de entrar.",
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: "E-mail ou senha inválidos." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("papel")
      .eq("id", data.user.id)
      .maybeSingle();

    const redirectTo = profile?.papel === "admin" ? "/admin" : "/ofertas";
    return NextResponse.json({ ok: true, redirectTo });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao realizar login." },
      { status: 500 }
    );
  }
}
