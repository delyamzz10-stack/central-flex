"use client";

import { CheckCircle2, Database, Globe, Lock, ShieldCheck } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";

export function FoundationHero() {
  const { t } = useLocale();

  const pillars = [
    { icon: ShieldCheck, label: "Allowlist anti-fake + Google OAuth" },
    { icon: Lock, label: "Paywall Gate (Stripe Webhook + Zelle)" },
    { icon: Database, label: "Migrations SQL + RLS prontos p/ Supabase" },
    { icon: Globe, label: "PT-BR padrão + EN + ES" },
  ];

  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="hud-card-gold p-8 sm:p-10">
        <p className="text-xs font-bold tracking-[0.18em] text-hud-gold uppercase">
          {t.home.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
          {t.home.titlePrefix}{" "}
          <span className="text-hud-gold">{t.home.titleHighlight}</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-hud-muted sm:text-base">
          {t.home.subtitle}
        </p>

        <div className="mt-6 rounded-xl border border-hud-green/30 bg-hud-surface-2 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-hud-green">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{t.home.foundationReady}</span>
          </div>
          <p className="mt-1 text-xs text-hud-muted">{t.home.foundationDesc}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border border-hud-border bg-hud-surface-2 px-4 py-3 text-xs font-medium text-hud-text"
            >
              <Icon className="h-4 w-4 shrink-0 text-hud-gold" />
              <span>{label}</span>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs text-hud-muted">{t.home.nextMilestones}</p>
      </div>
    </section>
  );
}
