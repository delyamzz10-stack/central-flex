import { NextResponse } from "next/server";
import { DEMO_ROLE_COOKIE } from "@/lib/auth/demo-session";
import { isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  if (!isDemoMode()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const response = NextResponse.json({ ok: true, redirectTo: "/login" });
  response.cookies.set(DEMO_ROLE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
