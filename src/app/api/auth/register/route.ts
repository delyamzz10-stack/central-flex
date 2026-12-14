import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE } from "@/lib/auth/demo-session";
import { getAppUrl, isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation/auth-schemas";
import { validateAllowedEmail } from "@/lib/validation/email-allowlist";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Dados de cadastro inválidos." },
        { status: 400 }
      );
    }

    const { nome, email, ddi, telefone, password } = parsed.data;
    const emailCheck = validateAllowedEmail(email);

    if (!emailCheck.valid) {
      return NextResponse.json(
        {
          error:
            "Use um provedor de e-mail confiável (Gmail, Outlook, Hotmail, Live, Yahoo, iCloud ou Proton) ou entre com Google.",
        },
        { status: 400 }
      );
    }

    const formattedPhone = telefone ? `${ddi} ${telefone}`.trim() : "";

    if (isDemoMode()) {
      const response = NextResponse.json({
        ok: true,
        requiresEmailConfirmation: false,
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

    const { data, error } = await supabase.auth.signUp({
      email: emailCheck.normalizedEmail,
      password,
      options: {
        emailRedirectTo: `${getAppUrl()}/auth/callback`,
        data: {
          nome,
          telefone: formattedPhone,
          accepted_terms_at: new Date().toISOString(),
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered")) {
        return NextResponse.json(
          { error: "Este e-mail já está cadastrado. Tente entrar na sua conta." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Não foi possível criar a conta agora. Tente novamente." },
        { status: 400 }
      );
    }

    const requiresConfirmation = !data.session;
    return NextResponse.json({
      ok: true,
      requiresEmailConfirmation: requiresConfirmation,
      redirectTo: requiresConfirmation ? null : "/ofertas",
    });
  } catch {
    return NextResponse.json(
      { error: "Erro inesperado ao processar o cadastro." },
      { status: 500 }
    );
  }
}
