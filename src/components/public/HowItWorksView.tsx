"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileLock2,
  Lock,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";

interface HowItWorksViewProps {
  isAuthenticated: boolean;
}

export function HowItWorksView({ isAuthenticated }: HowItWorksViewProps) {
  const { t } = useLocale();

  const purchaseSteps = [
    {
      icon: UserCheck,
      title: t.howItWorks.step1Title,
      desc: t.howItWorks.step1Desc,
    },
    {
      icon: Search,
      title: t.howItWorks.step2Title,
      desc: t.howItWorks.step2Desc,
    },
    {
      icon: CreditCard,
      title: t.howItWorks.step3Title,
      desc: t.howItWorks.step3Desc,
    },
    {
      icon: CheckCircle2,
      title: t.howItWorks.step4Title,
      desc: t.howItWorks.step4Desc,
    },
  ];

  const privacyCards = [
    {
      icon: ShieldCheck,
      title: t.howItWorks.privacy1Title,
      desc: t.howItWorks.privacy1Desc,
    },
    {
      icon: Lock,
      title: t.howItWorks.privacy2Title,
      desc: t.howItWorks.privacy2Desc,
    },
    {
      icon: CreditCard,
      title: t.howItWorks.privacy3Title,
      desc: t.howItWorks.privacy3Desc,
    },
    {
      icon: FileLock2,
      title: t.howItWorks.privacy4Title,
      desc: t.howItWorks.privacy4Desc,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-hud-gold uppercase">
            {t.howItWorks.eyebrow}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-hud-text sm:text-4xl">
            {t.howItWorks.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs text-hud-muted sm:text-sm">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <Link
          href={isAuthenticated ? "/ofertas" : "/login"}
          className="inline-flex items-center gap-2 rounded-md border border-hud-border bg-hud-surface px-4 py-2 text-xs font-semibold text-hud-text transition hover:border-hud-gold/60"
        >
          <ArrowLeft className="h-4 w-4 text-hud-gold" />
          <span>
            {isAuthenticated ? t.howItWorks.backToOffers : t.auth.backToLogin}
          </span>
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-bold text-hud-text">
          {t.howItWorks.buySectionTitle}
        </h2>
        <p className="mt-1 text-xs text-hud-muted">
          {t.howItWorks.buySectionSubtitle}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {purchaseSteps.map(({ icon: Icon, title, desc }) => (
            <article key={title} className="hud-card-gold p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md border border-hud-gold/40 bg-hud-gold/10 text-hud-gold">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-hud-text">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-hud-muted">
                {desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-hud-text">
          {t.howItWorks.privacySectionTitle}
        </h2>
        <p className="mt-1 text-xs text-hud-muted">
          {t.howItWorks.privacySectionSubtitle}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {privacyCards.map(({ icon: Icon, title, desc }) => (
            <article
              key={title}
              className="hud-card border-l-2 border-l-hud-gold p-5"
            >
              <div className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0 text-hud-gold" />
                <h3 className="text-sm font-bold text-hud-text">{title}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-hud-muted">
                {desc}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
