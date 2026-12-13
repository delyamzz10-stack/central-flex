import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_ROLE_COOKIE, parseDemoRole } from "@/lib/auth/demo-session";
import { isDemoMode } from "@/lib/env";

const PROTECTED_PREFIXES = [
  "/ofertas",
  "/minhas-compras",
  "/conta",
  "/checkout",
  "/admin",
];
const AUTH_PAGES = ["/login", "/cadastro", "/esqueci-senha"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isDemoMode()) {
    const role = parseDemoRole(request.cookies.get(DEMO_ROLE_COOKIE)?.value);

    if (!role && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (role && pathname.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/ofertas", request.url));
    }

    if (role && matchesPrefix(pathname, AUTH_PAGES)) {
      const target = role === "admin" ? "/admin" : "/ofertas";
      return NextResponse.redirect(new URL(target, request.url));
    }

    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options: CookieOptions;
          }>
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && matchesPrefix(pathname, PROTECTED_PREFIXES)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && matchesPrefix(pathname, AUTH_PAGES)) {
    return NextResponse.redirect(new URL("/ofertas", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/ofertas/:path*",
    "/minhas-compras/:path*",
    "/conta/:path*",
    "/checkout/:path*",
    "/admin/:path*",
    "/login",
    "/cadastro",
    "/esqueci-senha",
  ],
};
