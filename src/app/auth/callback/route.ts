import { NextResponse } from "next/server";
import { getAppUrl, isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/ofertas";
  }
  return raw;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = safeNextPath(searchParams.get("next"));
  const baseUrl = getAppUrl();

  if (isDemoMode() || !code) {
    return NextResponse.redirect(`${baseUrl}/login?error=auth_callback`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${baseUrl}/login?error=auth_callback`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${baseUrl}/login?error=auth_callback`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", data.user.id)
    .maybeSingle();

  const target =
    nextPath !== "/ofertas"
      ? nextPath
      : profile?.papel === "admin"
        ? "/admin"
        : "/ofertas";

  return NextResponse.redirect(`${baseUrl}${target}`);
}
