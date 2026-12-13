"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldAlert,
  User,
  UserPlus,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { validateAllowedEmail } from "@/lib/validation/email-allowlist";
import { AuthField } from "./AuthField";
import { AuthShell } from "./AuthShell";
import { GoogleAuthButton } from "./GoogleAuthButton";

interface RegisterFormProps {
  demoMode: boolean;
}

export function RegisterForm({ demoMode }: RegisterFormProps) {
  const { t } = useLocale();
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [ddi, setDdi] = useState("+1");
  const [telefone, setTelefone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  const emailPreview = email.includes("@") ? validateAllowedEmail(email) : null;
  const emailInvalid = Boolean(emailPreview && !emailPreview.valid);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!validateAllowedEmail(email).valid) {
      setError(t.auth.allowlistError);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.passwordMinError);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.auth.passwordMismatchError);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          ddi,
          telefone,
          password,
          confirmPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.common.error);
        setLoading(false);
        return;
      }

      if (data.requiresEmailConfirmation) {
        setConfirmationSent(true);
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

  return (
    <AuthShell
      eyebrow={t.auth.registerEyebrow}
      title={t.auth.registerTitle}
      subtitle={t.auth.registerSubtitle}
      icon={<UserPlus className="h-5 w-5" />}
      demoMode={demoMode}
    >
      {confirmationSent ? (
        <div className="space-y-4 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-hud-green/15 text-hud-green">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-hud-text">
            {t.auth.registerSuccessTitle}
          </h2>
          <p className="text-xs leading-relaxed text-hud-muted">
            {t.auth.registerSuccessDesc}
          </p>
          <Link
            href="/login"
            className="btn-gold inline-flex w-full items-center justify-center py-2.5 text-xs"
          >
            {t.auth.backToLogin}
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

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <AuthField
              label={`${t.auth.fullNameLabel} *`}
              icon={<User className="h-4 w-4" />}
              required
              minLength={2}
              value={nome}
              onChange={setNome}
              placeholder={t.auth.fullNamePlaceholder}
            />

            <AuthField
              label={`${t.auth.emailLabel} *`}
              icon={<Mail className="h-4 w-4" />}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={setEmail}
              placeholder={t.auth.emailPlaceholder}
              invalid={emailInvalid}
              helperText={
                emailInvalid ? t.auth.allowlistError : t.auth.allowlistHint
              }
              helperTone={emailInvalid ? "danger" : "gold"}
            />

            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
                {t.auth.phoneLabel}
              </label>
              <div className="flex gap-2">
                <select
                  value={ddi}
                  onChange={(e) => setDdi(e.target.value)}
                  aria-label="Código do país"
                  className="rounded-md border border-hud-border bg-hud-bg px-2.5 py-2.5 font-mono text-xs text-hud-text outline-none focus:border-hud-gold"
                >
                  <option value="+1">+1</option>
                  <option value="+55">+55</option>
                  <option value="+351">+351</option>
                  <option value="+34">+34</option>
                </select>
                <div className="relative flex flex-1 items-center">
                  <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
                  <input
                    type="tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder={t.auth.phonePlaceholder}
                    className="w-full rounded-md border border-hud-border bg-hud-bg py-2.5 pl-10 pr-3 text-xs text-hud-text outline-none transition focus:border-hud-gold"
                  />
                </div>
              </div>
            </div>

            <AuthField
              label={`${t.auth.passwordLabel} *`}
              icon={<Lock className="h-4 w-4" />}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              placeholder={t.auth.passwordHint}
            />

            <AuthField
              label={`${t.auth.confirmPasswordLabel} *`}
              icon={<Lock className="h-4 w-4" />}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder={t.auth.confirmPasswordPlaceholder}
            />

            <button
              type="submit"
              disabled={loading}
              className="btn-gold mt-2 flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-xs"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>
                {loading ? t.auth.creatingAccount : t.auth.createAccount}
              </span>
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[11px] text-hud-muted">
            <span className="h-px flex-1 bg-hud-border" />
            <span>{t.auth.orDivider}</span>
            <span className="h-px flex-1 bg-hud-border" />
          </div>

          <div className="space-y-2.5">
            <GoogleAuthButton
              label={t.auth.signUpGoogle}
              demoMode={demoMode}
              onNotice={setError}
            />

            <Link
              href="/login"
              className="flex w-full items-center justify-center rounded-md border border-hud-border bg-hud-surface-2 py-2.5 text-xs font-semibold text-hud-text transition hover:border-hud-gold/50"
            >
              {t.auth.alreadyHaveAccount}
            </Link>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-md border border-hud-border bg-hud-surface-2 p-3 text-[11px] text-hud-muted">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-hud-gold" />
            <span>{t.auth.dataProtectedNotice}</span>
          </div>
        </>
      )}
    </AuthShell>
  );
}
