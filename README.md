# Central Flex (Nome Temporário) — Plataforma Web v1

Plataforma web de catálogo, checkout com Paywall Gate (Stripe Checkout + Webhook assinado + Zelle com comprovante privado) e painel administrativo com entrega manual acompanhada fora do site.

> **Nota de marca:** o nome **Central Flex** é temporário e está centralizado em `src/i18n/*.json` e `src/app/layout.tsx` para troca rápida quando a marca final for definida.

---

## Stack Técnica

* **Frontend / Backend:** Next.js 15 (App Router, TypeScript strict) + Tailwind CSS v4 + Lucide Icons
* **Banco de Dados, Auth & Storage:** Supabase (PostgreSQL + Row Level Security + Google OAuth + bucket privado `comprovantes`)
* **Pagamentos (Paywall Gate):** Stripe Checkout (Cartão / Apple Pay / Google Pay via Webhook assinado) + Zelle (comprovante manual aprovado pelo Admin)
* **Idiomas:** Português do Brasil (`PT-BR`, padrão), Inglês (`EN`) e Espanhol (`ES`)
* **Hospedagem alvo:** Hostinger (Node.js Web App ou VPS) + Cloudflare Free opcional (DNS/SSL/DDoS)

---

## Como Rodar Localmente (Modo Preview Local)

Requisitos: **Node.js 20+** e **npm 10+**.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

* Se `NEXT_PUBLIC_SUPABASE_URL` **não estiver preenchido** no `.env.local`, o site inicia automaticamente em **Modo Preview Local**:
  * Na tela `/login`, aparecem dois botões de demonstração (**Testar como Comprador** e **Testar como Admin**).
  * O catálogo, cupons (`BEMVINDO10` e `VIP15`), checkout Stripe/Zelle simulados e todas as ações do painel `/admin` funcionam sem precisar criar contas externas durante o desenvolvimento.

---

## Conectar ao Supabase e Stripe (Produção)

1. Copie `.env.example` para `.env.local` e preencha as chaves do cliente.
2. Execute a migração SQL em [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) no **SQL Editor** do projeto Supabase do cliente.
3. Siga o passo a passo completo em [`docs/SETUP_CLIENTE.md`](docs/SETUP_CLIENTE.md).

---

## Scripts Disponíveis

| Comando | Função |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento em `http://localhost:3000` |
| `npm run typecheck` | Executa checagem estrita de tipos (`tsc --noEmit`) |
| `npm run build` | Gera o build de produção otimizado do Next.js |
| `npm run start` | Sobe o servidor de produção após o build |

---

## Documentação e Referências do Projeto

* [`context/3-handoff-paywall-infra-testes.md`](context/3-handoff-paywall-infra-testes.md) — **Guia principal de handoff:** checklist do Supabase, Stripe Paywall (Test + Live), Hostinger + Cloudflare Free (com regra WAF p/ webhook) e roteiro completo de testes.
* [`context/2-banco-de-dados-sql.md`](context/2-banco-de-dados-sql.md) — Histórico oficial das migrações SQL, políticas RLS e checklist do painel Supabase.
* [`docs/SETUP_CLIENTE.md`](docs/SETUP_CLIENTE.md) — Manual resumido de publicação voltado ao cliente.
* [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) — Schema inicial completo do PostgreSQL.
