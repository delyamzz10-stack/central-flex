import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import type { UserProfile } from "@/types/domain";

export type AdminGuardResult =
  | { ok: true; user: UserProfile; demoMode: boolean }
  | { ok: false; response: NextResponse };

export async function requireAdminApi(): Promise<AdminGuardResult> {
  const { user, demoMode } = await getCurrentSession();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Não autenticado." }, { status: 401 }),
    };
  }
  if (user.papel !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Acesso restrito a administradores." },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user, demoMode };
}
