"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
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

  const roles = [
    {
      badge: "NÍVEL 01",
      title: "Administrador",
      subtitle: "Controle total da operação",
      icon: ShieldCheck,
      points: [
        "Cadastra e gerencia o estoque disponível por estado e cidade",
        "Valida comprovantes Zelle e aprova pagamentos pendentes",
        "Acompanha pedidos pagos via Stripe e registra a entrega manual",
        "Gerencia cupons de desconto e segurança das contas",
      ],
    },
    {
      badge: "NÍVEL 02",
      title: "Comprador",
      subtitle: "Compra protegida e transparente",
      icon: UserCheck,
      points: [
        "Cadastro verificado via Google ou provedor de e-mail confiável",
        "Filtra ofertas por estado, cidade, ZIP e gênero",
        "Paga no Paywall via Stripe (instantâneo) ou Zelle (comprovante)",
        "Acompanha cada status em tempo real em Minhas Compras",
      ],
    },
  ];

  const steps = [
    { n: "01", title: "Cadastro verificado", icon: UserCheck },
    { n: "02", title: "Escolha no catálogo", icon: Search },
    { n: "03", title: "Reserva de 10 min", icon: Clock },
    { n: "04", title: "Stripe ou Zelle", icon: CreditCard },
    { n: "05", title: "Confirmação ADM/Webhook", icon: ShieldCheck },
    { n: "06", title: "Entrega acompanhada", icon: CheckCircle2 },
  ];

  const rules = [
    {
      title: "RESERVA TEMPORÁRIA",
      desc: "Ao avançar ao pagamento, o item fica reservado por 10 minutos para evitar compra duplicada.",
    },
    {
      title: "PAYWALL VERIFICADO",
      desc: "Pagamentos via cartão são confirmados por Webhook assinado da Stripe; Zelle passa por aprovação do ADM.",
    },
    {
      title: "PERFIL PROTEGIDO",
      desc: "Dados cadastrais ficam bloqueados após a criação da conta; apenas a senha pode ser alterada pelo comprador.",
    },
    {
      title: "ENTREGA SEGURA",
      desc: "Nenhuma credencial sensível fica exposta no site: a entrega final é feita diretamente pelo administrador.",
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

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {roles.map(({ badge, title, subtitle, icon: Icon, points }) => (
          <section key={title} className="hud-card-gold p-6">
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-hud-border bg-hud-surface-2 px-2.5 py-0.5 font-mono text-[10px] font-bold text-hud-gold">
                {badge}
              </span>
              <Icon className="h-5 w-5 text-hud-gold" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-hud-text">{title}</h2>
            <p className="text-xs text-hud-muted">{subtitle}</p>
            <ul className="mt-4 space-y-2 text-xs text-hud-text/90">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-hud-gold" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="hud-card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-hud-text">
              {t.howItWorks.flowTitle}
            </h2>
            <p className="text-xs text-hud-muted">{t.howItWorks.flowSubtitle}</p>
          </div>
          <span className="rounded-full border border-hud-gold/40 bg-hud-gold/10 px-3 py-1 text-[11px] font-bold text-hud-gold">
            {t.howItWorks.flowBadge}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {steps.map(({ n, title, icon: Icon }) => (
            <div
              key={n}
              className="rounded-md border border-hud-border bg-hud-surface-2 p-3.5 text-center"
            >
              <span className="font-mono text-[10px] font-bold text-hud-gold">
                {n}
              </span>
              <Icon className="mx-auto my-2.5 h-5 w-5 text-hud-text" />
              <p className="text-xs font-semibold text-hud-text">{title}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {rules.map((rule) => (
          <div
            key={rule.title}
            className="hud-card border-l-2 border-l-hud-gold p-4"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-hud-gold">
              <Lock className="h-3.5 w-3.5" />
              <span>{rule.title}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-hud-muted">
              {rule.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
