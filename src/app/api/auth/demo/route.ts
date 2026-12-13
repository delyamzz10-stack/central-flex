import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE, parseDemoRole } from "@/lib/auth/demo-session";
import { isDemoMode } from "@/lib/env";

export async function POST(request: Request) {
  if (!isDemoMode()) {
    return NextResponse.json(
      { error: "Modo preview desabilitado neste ambiente." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const role = parseDemoRole(body?.role);

    if (!role) {
      return NextResponse.json({ error: "Perfil inválido." }, { status: 400 });
    }

    const redirectTo = role === "admin" ? "/admin" : "/ofertas";
    const response = NextResponse.json({ ok: true, role, redirectTo });
    response.cookies.set(DEMO_ROLE_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Não foi possível ativar o perfil de demonstração." },
      { status: 500 }
    );
  }
}
