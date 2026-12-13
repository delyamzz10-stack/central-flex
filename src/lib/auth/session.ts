import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types/domain";
import {
  DEMO_ROLE_COOKIE,
  getDemoUser,
  parseDemoRole,
} from "./demo-session";

export interface SessionInfo {
  user: UserProfile | null;
  demoMode: boolean;
}

export async function getCurrentSession(): Promise<SessionInfo> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const role = parseDemoRole(cookieStore.get(DEMO_ROLE_COOKIE)?.value);
    return {
      user: role ? getDemoUser(role) : null,
      demoMode: true,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { user: null, demoMode: true };
  }

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return { user: null, demoMode: false };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, nome, email, telefone, papel, criado_em")
    .eq("id", authUser.id)
    .maybeSingle();

  if (!profile) {
    return {
      user: {
        id: authUser.id,
        nome:
          (authUser.user_metadata?.nome as string | undefined) ||
          (authUser.user_metadata?.full_name as string | undefined) ||
          authUser.email?.split("@")[0] ||
          "Usuário",
        email: authUser.email ?? "",
        telefone: (authUser.user_metadata?.telefone as string | undefined) || "",
        papel: "comprador",
        criadoEm: authUser.created_at,
      },
      demoMode: false,
    };
  }

  return {
    user: {
      id: profile.id,
      nome: profile.nome,
      email: profile.email,
      telefone: profile.telefone ?? "",
      papel: profile.papel === "admin" ? "admin" : "comprador",
      criadoEm: profile.criado_em,
    },
    demoMode: false,
  };
}

export async function requireUser(): Promise<{
  user: UserProfile;
  demoMode: boolean;
}> {
  const session = await getCurrentSession();
  if (!session.user) {
    redirect("/login");
  }
  return { user: session.user, demoMode: session.demoMode };
}

export async function requireAdmin(): Promise<{
  user: UserProfile;
  demoMode: boolean;
}> {
  const session = await requireUser();
  if (session.user.papel !== "admin") {
    redirect("/ofertas");
  }
  return session;
}
