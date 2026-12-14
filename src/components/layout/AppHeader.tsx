"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Loader2,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  User,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { LanguageSwitcher } from "./LanguageSwitcher";
import type { UserProfile } from "@/types/domain";

interface AppHeaderProps {
  user?: UserProfile | null;
  demoMode?: boolean;
}

export function AppHeader({ user = null, demoMode = false }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const [loggingOut, setLoggingOut] = useState(false);

  const firstName = user?.nome?.split(" ")[0] ?? "";

  const buyerTabs = [
    { href: "/ofertas", label: t.nav.offers, icon: Store },
    { href: "/minhas-compras", label: t.nav.myOrders, icon: Briefcase },
    { href: "/conta", label: t.nav.account, icon: User },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-hud-border bg-hud-bg/95 backdrop-blur">
      {demoMode && (
        <div className="border-b border-hud-gold/30 bg-hud-gold/10 px-4 py-1.5 text-center text-xs font-medium text-hud-gold-soft">
          {t.nav.demoBanner}
        </div>
      )}

      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href={user ? "/ofertas" : "/login"} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-hud-gold/40 bg-hud-surface text-hud-gold">
            <ShieldCheck className="h-5 w-5" />
          </span>
          {user ? (
            <span className="text-sm font-bold text-hud-text">
              {t.nav.hello}, {firstName}!
            </span>
          ) : (
            <span className="flex flex-col leading-tight">
              <strong className="text-sm tracking-[0.12em] text-hud-text">
                {t.brand.name}
              </strong>
              <span className="text-[9px] tracking-[0.2em] text-hud-muted">
                {t.brand.subtitle}
              </span>
            </span>
          )}
        </Link>

        {user ? (
          <nav className="order-3 flex w-full flex-wrap items-center justify-center gap-2 sm:order-2 sm:w-auto">
            {buyerTabs.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-hud-gold bg-hud-gold text-[#04201c]"
                      : "border-hud-border bg-hud-surface text-hud-muted hover:border-hud-gold/60 hover:text-hud-text"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            {user.papel === "admin" && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                  pathname.startsWith("/admin")
                    ? "border-hud-gold bg-hud-gold text-[#04201c]"
                    : "border-hud-gold/40 bg-hud-surface text-hud-gold hover:bg-hud-surface-2"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t.nav.admin}
              </Link>
            )}
          </nav>
        ) : null}

        <div className="order-2 flex items-center gap-3 sm:order-3">
          {!user && (
            <Link
              href="/como-funciona"
              className="text-xs font-medium text-hud-muted transition hover:text-hud-gold"
            >
              {t.nav.howItWorks}
            </Link>
          )}
          <LanguageSwitcher />
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-hud-border bg-hud-surface px-3 py-1.5 text-xs font-semibold text-hud-muted transition hover:border-hud-danger/50 hover:text-hud-danger disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>{t.nav.logout}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
