"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { AuthShell } from "./AuthShell";

interface ForgotPasswordFormProps {
  demoMode: boolean;
}

export function ForgotPasswordForm({ demoMode }: ForgotPasswordFormProps) {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        setLoading(false);
        return;
      }
      setSent(true);
      setLoading(false);
    } catch {
      setError(t.common.error);
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t.auth.forgotEyebrow}
      title={t.auth.forgotTitle}
      subtitle={t.auth.forgotSubtitle}
      icon={<KeyRound className="h-5 w-5" />}
      demoMode={demoMode}
    >
      {sent ? (
        <div className="space-y-4 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-hud-green/15 text-hud-green">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-hud-text">
            {t.auth.resetSuccessTitle}
          </h2>
          <p className="text-xs leading-relaxed text-hud-muted">
            {t.auth.resetSuccessDesc}
          </p>
          <Link
            href="/login"
            className="btn-gold inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.auth.backToLogin}</span>
          </Link>
        </div>
      ) : (
        <>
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-md border border-hud-border bg-hud-bg py-2.5 pl-10 pr-3 text-xs text-hud-text outline-none transition focus:border-hud-gold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-xs"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? t.auth.sending : t.auth.sendResetLink}</span>
            </button>

            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 rounded-md border border-hud-border bg-hud-surface-2 py-2.5 text-xs font-semibold text-hud-text transition hover:border-hud-gold/50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.auth.backToLogin}</span>
            </Link>
          </form>
        </>
      )}
    </AuthShell>
  );
}
