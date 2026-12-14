# Guia de Configuração e Publicação (Para o Cliente)

Este manual explica, passo a passo, como configurar **suas próprias contas** (Supabase, Google, Stripe, Zelle e Hostinger) para colocar o site no ar com 100% do controle e dos recebimentos na sua conta.

---

## Visão Geral do Fluxo

```text
  [Comprador] -> [Cloudflare Free (opcional)] -> [Hostinger (Node.js / VPS)]
                                                        |
                                   +--------------------+--------------------+
                                   v                                         v
                         [Supabase (Sua Conta)]                    [Stripe (Sua Conta)]
                         - Banco PostgreSQL + RLS                  - Pagamento por Cartão
                         - Login / Google OAuth                    - Webhook -> marca PAGO
                         - Comprovantes Zelle (privado)            - Depósito no seu banco
```

---

## Etapa 1 — Criar o Banco de Dados no Supabase

1. Acesse https://supabase.com e crie um projeto gratuito (escolha uma região nos EUA, ex.: `East US`, se os compradores forem majoritariamente dos EUA).
2. No menu lateral, abra **SQL Editor** → clique em **New query**.
3. Copie **todo o conteúdo** do arquivo [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql), cole no editor e clique em **Run**.
   * Isso cria automaticamente as tabelas (`profiles`, `items`, `coupons`, `orders`, `order_items`), índices, reserva atômica de 10 minutos, Row Level Security (RLS) e o bucket privado `comprovantes`.
4. Vá em **Authentication → Providers → Email** e mantenha **Confirm email** ativado (exige que novos usuários confirmem o e-mail real antes de comprar).
5. Vá em **Authentication → URL Configuration**:
   * **Site URL:** `https://SEU-DOMINIO.com`
   * **Redirect URLs:** adicione `https://SEU-DOMINIO.com/auth/callback`
6. Vá em **Project Settings → API** e anote as 3 chaves:
   * `NEXT_PUBLIC_SUPABASE_URL` (Project URL)
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY` (chave `anon public`)
   * `SUPABASE_SERVICE_ROLE_KEY` (chave `service_role` — **secreta, nunca expor no navegador**)

---

## Etapa 2 — Ativar Login com Google (Anti-Fake)

1. Acesse https://console.cloud.google.com e crie um projeto.
2. Em **APIs & Services → OAuth consent screen**, configure o nome do app e salve.
3. Em **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   * Tipo: **Web application**
   * **Authorized redirect URIs:** cole a Callback URL exibida no painel do Supabase em **Authentication → Providers → Google** (formato `https://<SEU-PROJETO>.supabase.co/auth/v1/callback`).
4. Copie o **Client ID** e o **Client Secret** gerados no Google e cole em **Supabase → Authentication → Providers → Google** → ative **Enable Sign in with Google** → **Save**.

---

## Etapa 3 — Configurar Recebimento via Stripe (Cartão)

1. Crie ou acesse sua conta em https://dashboard.stripe.com e complete a verificação cadastral + conta bancária de destino dos repasses.
2. Em **Developers → API keys**, copie:
   * `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_live_...` em produção ou `pk_test_...` em testes)
   * `STRIPE_SECRET_KEY` (`sk_live_...` em produção ou `sk_test_...` em testes)
3. Em **Developers → Webhooks → Add endpoint**:
   * **Endpoint URL:** `https://SEU-DOMINIO.com/api/webhooks/stripe`
   * **Events to listen to:** selecione **apenas estes 2 eventos**:
     * `checkout.session.completed`
     * `checkout.session.expired`
   * Salve e clique em **Reveal** no **Signing secret** (`whsec_...`) → salve em `STRIPE_WEBHOOK_SECRET`.

> **Importante:** se a conta Stripe estiver em análise ou não for usada inicialmente, o site continua operando normalmente pelo trilho **Zelle**.

---

## Etapa 4 — Configurar Recebimento via Zelle (Manual)

O Zelle não precisa de API. Basta definir nas variáveis de ambiente o nome e o contato (e-mail ou telefone) vinculados ao Zelle da sua conta bancária:

* `NEXT_PUBLIC_ZELLE_RECIPIENT_NAME` — Nome exibido ao comprador na tela de pagamento.
* `NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT` — E-mail ou telefone cadastrado no seu Zelle.

Quando um comprador paga por Zelle, ele anexa o comprovante obrigatório no checkout. O pedido aparece em `/admin` com o botão **Ver comprovante** (link privado temporário de 60s), **Aprovar** e **Recusar**.

---

## Etapa 5 — Hospedar na Hostinger (Node.js Web App ou VPS)

> **Atenção:** hospedagem compartilhada comum de PHP/HTML estático **não** executa Next.js SSR/APIs. Contrate um plano com **Node.js Web App** (Business/Cloud) ou uma **VPS** com Node.js 20+.

### Variáveis de Ambiente obrigatórias na Hostinger
Preencha exatamente as chaves listadas em [`.env.example`](../.env.example):

```env
NEXT_PUBLIC_APP_URL=https://SEU-DOMINIO.com
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_ZELLE_RECIPIENT_NAME=Nome da Empresa
NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT=pagamentos@seudominio.com
```

### Opção A — Hostinger Node.js Web App (mais simples)
1. Conecte o repositório Git no painel **Node.js Web App** da Hostinger (branch `main`, Node.js `20` ou `22`).
2. Configure o comando de build `npm run build` e inicialização `npm run start`.
3. Cadastre as variáveis de ambiente acima no painel, ative o SSL gratuito da Hostinger e faça o deploy.

### Opção B — Hostinger VPS (Ubuntu + PM2 + Nginx)
```bash
git clone <URL-DO-REPOSITORIO> central-flex
cd central-flex
cp .env.example .env.local
# Edite .env.local com as chaves reais
npm ci
npm run build
npx pm2 start npm --name "central-flex" -- start
npx pm2 save
```
Configure o Nginx como proxy reverso apontando `https://SEU-DOMINIO.com` para `http://127.0.0.1:3000` com certificado SSL via Certbot.

### Bônus Opcional — Cloudflare Free (Proteção DDoS e SSL — Custo $0)
1. Crie uma conta gratuita em https://dash.cloudflare.com e adicione seu domínio no plano **Free**.
2. Aponte o registro DNS `A` para o IP da Hostinger com proxy ativado (**Proxied / nuvem laranja**).
3. Troque os 2 nameservers do domínio para os informados pela Cloudflare e defina **SSL/TLS → Full (strict)**.

---

## Etapa 6 — Promover Sua Conta para Administrador

Por segurança, não existe senha administrativa fixa no código.

1. Abra seu site publicado (`https://SEU-DOMINIO.com/cadastro`) e crie sua conta normalmente (ou entre com Google) usando **`delyamzz10@gmail.com`**.
2. No **Supabase → SQL Editor**, execute o comando abaixo:

```sql
update public.profiles
   set papel = 'admin'
 where email = 'delyamzz10@gmail.com';
```

> Para detalhes técnicos de Stripe CLI em modo teste, regra WAF da Cloudflare para webhooks e roteiro completo de validação, consulte [`context/3-handoff-paywall-infra-testes.md`](../context/3-handoff-paywall-infra-testes.md).

3. Faça logout e login novamente. O botão **Painel ADM** (`/admin`) ficará liberado para cadastrar o estoque (manualmente ou por CSV), criar cupons, aprovar comprovantes Zelle e gerenciar entregas.

---

## Como Alterar o Nome Temporário ("Central Flex")

Quando definir a marca oficial, basta substituir `"CENTRAL FLEX"` nos seguintes arquivos:
* `src/i18n/pt.json`, `src/i18n/en.json` e `src/i18n/es.json` (seções `brand` e `home`)
* `src/app/layout.tsx` (`metadata.title`)
* Rodapés das páginas em `src/app/**/page.tsx`
