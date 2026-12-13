"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { AuthField } from "@/components/auth/AuthField";
import type { UserProfile } from "@/types/domain";

interface AccountViewProps {
  user: UserProfile;
}

export function AccountView({ user }: AccountViewProps) {
  const { t } = useLocale();
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleChangePassword(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError(t.auth.passwordMinError);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError(t.auth.passwordMismatchError);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.common.error);
        setSaving(false);
        return;
      }

      setSuccess(t.account.passwordUpdated);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setSaving(false);
    } catch {
      setError(t.common.error);
      setSaving(false);
    }
  }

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
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
        {t.account.title}
      </h1>
      <p className="mt-1.5 text-xs text-hud-muted sm:text-sm">
        {t.account.subtitle}
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="hud-card p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-hud-gold" />
            <h2 className="text-base font-bold text-hud-text">
              {t.account.profileCardTitle}
            </h2>
          </div>
          <p className="mt-1 text-xs text-hud-muted">
            {t.account.profileCardDesc}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
                {t.auth.fullNameLabel}
              </label>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
                <input
                  disabled
                  value={user.nome}
                  className="w-full rounded-md border border-hud-border bg-hud-surface-2 py-2.5 pl-10 pr-3 text-xs text-hud-text/80"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
                {t.auth.emailLabel}
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
                <input
                  disabled
                  value={user.email}
                  className="w-full rounded-md border border-hud-border bg-hud-surface-2 py-2.5 pl-10 pr-3 text-xs text-hud-text/80"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold tracking-wider text-hud-muted">
                {t.auth.phoneLabel}
              </label>
              <div className="relative flex items-center">
                <Phone className="pointer-events-none absolute left-3 h-4 w-4 text-hud-muted" />
                <input
                  disabled
                  value={user.telefone || "—"}
                  className="w-full rounded-md border border-hud-border bg-hud-surface-2 py-2.5 pl-10 pr-3 font-mono text-xs text-hud-text/80"
                />
              </div>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-hud-muted">
            {t.account.profileSupportHint}
          </p>
        </section>

        <section className="hud-card-gold p-6">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-hud-gold" />
            <h2 className="text-base font-bold text-hud-text">
              {t.account.securityCardTitle}
            </h2>
          </div>
          <p className="mt-1 text-xs text-hud-muted">
            {t.account.securityCardDesc}
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-hud-danger/40 bg-hud-danger/10 p-3 text-xs text-hud-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-hud-green/40 bg-hud-green/10 p-3 text-xs text-hud-green">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            <AuthField
              label={t.account.currentPassword}
              icon={<Lock className="h-4 w-4" />}
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />

            <AuthField
              label={t.account.newPassword}
              icon={<Lock className="h-4 w-4" />}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={setNewPassword}
              helperText={t.account.passwordRuleHint}
            />

            <AuthField
              label={t.account.confirmNewPassword}
              icon={<Lock className="h-4 w-4" />}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={setConfirmNewPassword}
            />

            <button
              type="submit"
              disabled={saving}
              className="btn-gold flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-xs"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {saving
                  ? t.account.changingPassword
                  : t.account.changePasswordBtn}
              </span>
            </button>
          </form>
        </section>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-hud-border bg-hud-surface px-4 py-2.5 text-xs font-semibold text-hud-muted transition hover:border-hud-danger/60 hover:text-hud-danger disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4" />
          )}
          <span>{t.account.signOutAccount}</span>
        </button>
      </div>
    </div>
  );
}
