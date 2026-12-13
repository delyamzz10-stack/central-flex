"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { AuthShell } from "./AuthShell";
import { GoogleAuthButton } from "./GoogleAuthButton";

interface LoginFormProps {
  demoMode: boolean;
  initialError?: string;
}

export function LoginForm({ demoMode, initialError = "" }: LoginFormProps) {
  const { t } = useLocale();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"comprador" | "admin" | null>(
    null
  );
  const [error, setError] = useState(initialError);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.auth.invalidCredentials);
        setLoading(false);
        return;
      }

      router.push(data.redirectTo || "/ofertas");
      router.refresh();
    } catch {
      setError(t.common.error);
      setLoading(false);
    }
  }

  async function handleDemoLogin(role: "comprador" | "admin") {
    setError("");
    setDemoLoading(role);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        setDemoLoading(null);
        return;
      }
      router.push(data.redirectTo || "/ofertas");
      router.refresh();
    } catch {
      setError(t.common.error);
      setDemoLoading(null);
    }
  }

  return (
    <AuthShell
      eyebrow={t.auth.loginEyebrow}
      title={t.auth.loginTitle}
      subtitle={t.auth.loginSubtitle}
      icon={<LogIn className="h-5 w-5" />}
      demoMode={demoMode}
    >
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-md border border-hud-danger/40 bg-hud-danger/10 p-3 text-xs text-hud-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
            {t.auth.emailLabel}
          </label>
          <div className="relative flex items-center">
            <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="w-full rounded-md border border-hud-border bg-hud-bg py-2.5 pl-10 pr-3 text-xs text-hud-text outline-none transition focus:border-hud-gold"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
            {t.auth.passwordLabel}
          </label>
          <div className="relative flex items-center">
            <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-hud-border bg-hud-bg py-2.5 pl-10 pr-10 text-xs text-hud-text outline-none transition focus:border-hud-gold"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Mostrar ou ocultar senha"
              className="absolute right-3 cursor-pointer text-hud-muted transition hover:text-hud-text"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="mt-1.5 text-right">
            <Link
              href="/esqueci-senha"
              className="text-xs font-semibold text-hud-gold transition hover:text-hud-gold-soft"
            >
              {t.auth.forgotPassword}
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-xs"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          <span>{loading ? t.auth.signingIn : t.auth.signIn}</span>
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[11px] text-hud-muted">
        <span className="h-px flex-1 bg-hud-border" />
        <span>{t.auth.orDivider}</span>
        <span className="h-px flex-1 bg-hud-border" />
      </div>

      <div className="space-y-2.5">
        <GoogleAuthButton
          label={t.auth.signInGoogle}
          demoMode={demoMode}
          onNotice={setError}
        />

        <Link
          href="/cadastro"
          className="flex w-full items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 py-2.5 text-xs font-semibold text-hud-text transition hover:border-hud-gold/50"
        >
          {t.auth.createFreeAccount}
        </Link>
      </div>

      {demoMode && (
        <div className="mt-6 rounded-md border border-hud-gold/30 bg-hud-gold/5 p-3.5">
          <p className="text-[11px] font-bold tracking-wider text-hud-gold uppercase">
            {t.auth.demoAccessTitle}
          </p>
          <p className="mt-1 text-[11px] text-hud-muted">
            {t.auth.demoAccessDesc}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleDemoLogin("comprador")}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-hud-border bg-hud-surface px-3 py-2 text-[11px] font-semibold text-hud-text transition hover:border-hud-gold/60 disabled:opacity-60"
            >
              {demoLoading === "comprador" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-hud-gold" />
              ) : (
                <User className="h-3.5 w-3.5 text-hud-gold" />
              )}
              <span>{t.auth.demoBuyerBtn}</span>
            </button>
            <button
              type="button"
              disabled={demoLoading !== null}
              onClick={() => handleDemoLogin("admin")}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-hud-border bg-hud-surface px-3 py-2 text-[11px] font-semibold text-hud-text transition hover:border-hud-gold/60 disabled:opacity-60"
            >
              {demoLoading === "admin" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-hud-gold" />
              ) : (
                <SlidersHorizontal className="h-3.5 w-3.5 text-hud-gold" />
              )}
              <span>{t.auth.demoAdminBtn}</span>
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
