# Contexto 3 — Handoff Completo: Supabase, Stripe Paywall, Hostinger + Cloudflare Free e Roteiro de Testes

**Data:** 2026-12-14  
**Destinatários:** Equipe de continuidade e assistente de IA do próximo desenvolvedor.  
**E-mail unificado das 4 contas de infraestrutura (Supabase, Stripe, Cloudflare e Hostinger):** `delyamzz10@gmail.com`  
**Marca atual:** `Central Flex` *(nome temporário — pronto para troca quando o cliente definir o nome definitivo).*

> **Segurança:** nenhuma senha, API key (`sk_live_`, `whsec_`, `service_role`) ou token deve ser escrito neste arquivo ou commitado no Git. Todas as chaves ficam exclusivamente em `.env.local` (desenvolvimento) e nas variáveis de ambiente da Hostinger (produção).

---

## 1. Estado Atual do Projeto (O que já está pronto e buildando)

A v1 em **Next.js 15 (App Router, TypeScript strict) + Tailwind CSS v4 + Lucide Icons + Supabase + Stripe** está concluída e compilando com **27 rotas** (`npm run typecheck` e `npm run build` verdes):

* **Design aprovado:** *Carbon Minimalist Precision* (`#0c0c0e`, superfícies `#131316` / `#1a1a1f`, bordas `#26262b`, dourado champanhe `#d4a24c`, `Inter` + `JetBrains Mono`, zero emojis, 100% ícones Lucide).
* **Idiomas:** `PT-BR` (padrão) + `EN` + `ES` com seletor no cabeçalho (`src/i18n/`).
* **Autenticação anti-fake (`/login`, `/cadastro`, `/esqueci-senha`, `/auth/callback`):**
  * Google OAuth + cadastro enxuto (Nome, E-mail, Telefone com DDI detectado automaticamente por IP via `cf-ipcountry` / `GET /api/geo` e 206 países disponíveis, Senha mín. 8 + Confirmar senha).
  * Validação server-side por **allowlist estrita** (`src/lib/validation/email-allowlist.ts`): aceita apenas Gmail, Outlook, Hotmail, Live, Yahoo, iCloud e Proton, bloqueando domínios descartáveis (TempMail, 1secmail etc.).
* **Área do Comprador (`/ofertas`, `/minhas-compras`, `/conta`, `/como-funciona`):**
  * Catálogo com filtros reais, Grade de Estados (5 colunas), chips clicáveis e cards de cidades (4 colunas).
  * Módulo "Quero ser vendedor" **oculto intencionalmente na v1** (apenas papéis `admin` e `comprador`).
* **Paywall Gate (`/api/checkout/*`, `/api/webhooks/stripe`, `/checkout/retorno`):**
  * Modal de 3 passos (Resumo + Cupom → Stripe ou Zelle com comprovante obrigatório → Confirmação).
  * Preço e cupom calculados **somente no servidor em centavos inteiros**.
  * Reserva atômica com TTL no PostgreSQL (`reserve_items_for_checkout`).
  * Webhook Stripe validado por assinatura HMAC com `rawBody` (`await request.text()`) e guarda de idempotência.
  * Comprovantes Zelle enviados para bucket **privado** (`comprovantes`) no Supabase Storage.
* **Painel Admin (`/admin` e `/api/admin/*`):**
  * 4 KPIs, fila de Pedidos & Paywall (contato do comprador + botão copiar + link assinado de 60s para comprovante Zelle + **Aprovar / Recusar Zelle** + **Marcar entregue**), cadastro manual + importação CSV de estoque e gestão de cupons.
  * **Entrega manual fora do site:** o sistema nunca expõe credenciais/senhas/OTP automaticamente ao comprador.
* **Modo Preview Local automático:** sem `NEXT_PUBLIC_SUPABASE_URL` no `.env.local`, o app roda em modo demonstração local com botões *Testar como Comprador* e *Testar como Admin* na tela `/login`.

---

## 2. Checklist Completo do Supabase (`delyamzz10@gmail.com`)

Execute na ordem abaixo dentro do projeto Supabase criado em `delyamzz10@gmail.com`:

### 2.1 Rodar a Migração SQL 001
1. Acesse **SQL Editor → New query**.
2. Cole integralmente [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) e clique em **Run**.
3. Confirme que foram criados:
   * **Table Editor:** 5 tabelas (`profiles`, `items`, `coupons`, `orders`, `order_items`), todas com **RLS Enabled**.
   * **Database → Views:** view `catalog_items` (expõe apenas campos seguros do catálogo, nunca `observacao_admin`).
   * **Database → Functions:** `is_admin`, `handle_new_user`, `release_expired_reservations`, `reserve_items_for_checkout`.
   * **Storage → Buckets:** bucket `comprovantes` marcado como **Private** (`public = false`, limite 5 MB).

### 2.2 Configurar Autenticação (E-mail Real + Google OAuth)
1. **Authentication → Providers → Email:**
   * Manter **Enable Email provider** ativado.
   * Manter **Confirm email** ativado (exige confirmação do link no e-mail real antes do primeiro login).
2. **Authentication → URL Configuration:**
   * **Site URL:** `http://localhost:3000` (durante testes locais) → trocar para `https://SEU-DOMINIO.com` ao publicar na Hostinger.
   * **Redirect URLs:** adicionar as duas URLs abaixo:
     * `http://localhost:3000/auth/callback`
     * `https://SEU-DOMINIO.com/auth/callback`
3. **Authentication → Providers → Google:**
   * Copie a **Callback URL** exibida pelo Supabase (`https://<PROJECT-REF>.supabase.co/auth/v1/callback`).
   * No Google Cloud Console (logado com `delyamzz10@gmail.com`), vá em **APIs & Services → Credentials → Create Credentials → OAuth client ID (Web application)** e adicione essa Callback URL em *Authorized redirect URIs*.
   * Cole o **Client ID** e **Client Secret** no Supabase → **Enable Sign in with Google → Save**.
4. **Atenção ao SMTP padrão do Supabase (ponto crítico antes de ir para clientes reais):**
   * O servidor de e-mail embutido do Supabase tem limite baixo (~2 e-mails/hora) para confirmação de cadastro e recuperação de senha.
   * Para testes iniciais serve, mas antes de abrir para tráfego real configure um **Custom SMTP** gratuito (ex.: **Resend** ou **Brevo**) em **Authentication → SMTP Settings**.

### 2.3 Coletar as 3 Chaves do Supabase
Em **Project Settings → API**:
* `NEXT_PUBLIC_SUPABASE_URL` → Project URL
* `NEXT_PUBLIC_SUPABASE_ANON_KEY` → chave `anon` (`public`)
* `SUPABASE_SERVICE_ROLE_KEY` → chave `service_role` (**secreta — somente servidor**)

### 2.4 Promover `delyamzz10@gmail.com` para Admin
Não existe senha fixa de admin no banco. Depois que o site estiver conectado ao Supabase:
1. Acesse `/cadastro` (ou entre com Google) usando **`delyamzz10@gmail.com`** e confirme o e-mail.
2. Rode no **SQL Editor** do Supabase:

```sql
update public.profiles
   set papel = 'admin'
 where email = 'delyamzz10@gmail.com';
```

3. Faça logout e login novamente → o botão **Painel ADM** (`/admin`) será exibido automaticamente.

---

## 3. Passo a Passo do Paywall na Stripe (`delyamzz10@gmail.com`)

### 3.1 Fase A — Testar em Modo Teste (Test Mode, sem cobrar dinheiro real)
1. Acesse https://dashboard.stripe.com com **`delyamzz10@gmail.com`** e ative o toggle **Test mode** (canto superior direito).
2. Em **Developers → API keys**, copie para o seu `.env.local`:
   * `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...`
   * `STRIPE_SECRET_KEY=sk_test_...`
3. Para testar o **Webhook** no seu PC (`localhost:3000`), instale a **Stripe CLI** e rode em um segundo terminal:

```bash
stripe login
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

4. A CLI vai imprimir um segredo `whsec_...` no terminal → cole em `STRIPE_WEBHOOK_SECRET=whsec_...` no `.env.local` e reinicie o `npm run dev`.
5. No checkout do site, pague usando o cartão de teste oficial da Stripe:
   * **Número:** `4242 4242 4242 4242`
   * **Validade:** qualquer data futura (ex.: `12/30`) | **CVC:** qualquer 3 dígitos (ex.: `123`)
6. Confirme no terminal da Stripe CLI que o evento `checkout.session.completed` retornou **HTTP `200`** e que no banco o pedido mudou sozinho para `pago` e o item para `vendido`.

### 3.2 Fase B — Virar para Produção (Live Mode)
1. Complete o cadastro empresarial e cadastre a **conta bancária de destino** na Stripe (é onde a Stripe deposita as vendas automaticamente).
2. Desative o **Test mode** (entre em **Live mode**).
3. Em **Developers → API keys**, copie `pk_live_...` e `sk_live_...` para as variáveis de ambiente da **Hostinger**.
4. Em **Developers → Webhooks → Add endpoint**:
   * **Endpoint URL:** `https://SEU-DOMINIO.com/api/webhooks/stripe`
   * **Events to listen to:** marque **exatamente estes 2 eventos**:
     * `checkout.session.completed`
     * `checkout.session.expired`
   * Salve, clique em **Reveal** no **Signing secret** (`whsec_...`) e cole em `STRIPE_WEBHOOK_SECRET` na Hostinger.

### 3.3 Regras de Ouro do Paywall no Código (Para a próxima IA NÃO quebrar)
* **Nunca** confiar em preço/desconto enviado pelo browser (`src/lib/checkout/pricing.ts` calcula em centavos no servidor).
* **Nunca** trocar `await request.text()` por `await request.json()` em `src/app/api/webhooks/stripe/route.ts` (quebra a assinatura HMAC).
* **Nunca** marcar pedido como `pago` em `src/app/checkout/retorno/page.tsx` (essa página é estritamente somente-leitura).
* **Zelle** opera 100% independente da Stripe: basta preencher `NEXT_PUBLIC_ZELLE_RECIPIENT_NAME` e `NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT` no ambiente.

---

## 4. Combo Hostinger + Cloudflare Free (`delyamzz10@gmail.com`)

```text
  [Comprador]
       |
       v
  [Cloudflare Free ($0)]   <- DNS + SSL/TLS + Protecao DDoS / Bots (nao e hospedagem)
       |
       v
  [Hostinger Node.js/VPS]  <- Unica hospedagem paga (roda Next.js 15 nativamente)
       |
       +---> Supabase (PostgreSQL + Auth + Storage privado)
       +---> Stripe   (Cartao + Webhook /api/webhooks/stripe)
```

### 4.1 Parte A — Subir o Site na Hostinger (`delyamzz10@gmail.com`)
> **Pré-requisito obrigatório:** usar plano **Hostinger Node.js Web App** (Business/Cloud) ou **VPS** com Node.js 20+. Hospedagem compartilhada comum de PHP/HTML **não** executa Next.js SSR nem rotas de API.

Configure todas as variáveis abaixo no painel da Hostinger (ou em `.env.local` na VPS):

```env
NEXT_PUBLIC_APP_URL=https://SEU-DOMINIO.com
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_ZELLE_RECIPIENT_NAME=Nome da Empresa
NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT=delyamzz10@gmail.com
NEXT_PUBLIC_SUPPORT_WHATSAPP_URL=
```

* **Na Hostinger Node.js Web App:** conecte o repositório Git (`main`), selecione Node.js `20` ou `22`, build `npm run build`, start `npm run start`, cole as variáveis acima e clique em Deploy.
* **Na Hostinger VPS (Ubuntu + PM2 + Nginx):**
  ```bash
  git clone https://github.com/delyamzz10-stack/central-flex.git
  cd central-flex
  cp .env.example .env.local
  # Preencher .env.local com as chaves reais
  npm ci
  npm run build
  npx pm2 start npm --name "central-flex" -- start
  npx pm2 save
  ```
  Configure o Nginx como proxy reverso de `https://SEU-DOMINIO.com` para `http://127.0.0.1:3000` (com `client_max_body_size 10M;` para comportar comprovantes Zelle de até 5 MB!).

> **Independência de contas:** o repositório oficial de deploy fica na própria conta GitHub do cliente (`https://github.com/delyamzz10-stack/central-flex.git`), evitando vincular contas GitHub pessoais dos desenvolvedores na Hostinger ou no Supabase do cliente.

### 4.2 Parte B — Conectar a Cloudflare Free na frente da Hostinger (`delyamzz10@gmail.com`)
1. Acesse https://dash.cloudflare.com com **`delyamzz10@gmail.com`** → **Add a domain** → digite o domínio → selecione o plano **Free ($0)**.
2. A Cloudflare vai escanear os registros DNS atuais. Confira se existem registros apontando para a Hostinger:
   * Tipo `A` | Name `@` | Content `<IP da Hostinger>` | Proxy status: **Proxied (nuvem laranja)**
   * Tipo `CNAME` (ou `A`) | Name `www` | Content `SEU-DOMINIO.com` (ou IP) | **Proxied (nuvem laranja)**
3. Copie os **2 Nameservers** fornecidos pela Cloudflare (ex.: `*.ns.cloudflare.com`).
4. No painel da **Hostinger → Domínios → DNS / Nameservers**, clique em **Alterar nameservers** e cole os 2 da Cloudflare. Aguarde a propagação (15 min a 24h).
5. De volta na **Cloudflare**:
   * **SSL/TLS → Overview:** marque **Full (strict)** (garante criptografia ponta a ponta entre navegador ↔ Cloudflare ↔ Hostinger).
   * **SSL/TLS → Edge Certificates:** ative **Always Use HTTPS**.
   * **Security → Bots:** ative **Bot Fight Mode** (gratuito, bloqueia bots automáticos).
6. **REGRA OBRIGATÓRIA para não bloquear o Webhook da Stripe:**
   * Vá em **Security → WAF → Custom rules → Create rule**:
     * **Rule name:** `Allow Stripe Webhooks`
     * **Field:** `URI Path` | **Operator:** `equals` | **Value:** `/api/webhooks/stripe`
     * **Action:** `Skip` (marcar *All remaining custom rules* e *Super Bot Fight Mode* / desafios).
   * Isso garante que a Cloudflare nunca exiba captcha/challenge para os servidores da Stripe quando uma venda for concluída!

---

## 5. Roteiro Completo de Testes (Validar Antes de Abrir p/ Clientes)

### Fase 1 — Testes Locais (Modo Preview ou com `.env.local` de Teste)
1. **Rotas & Idiomas:**
   * `/` deslogado redireciona para `/login`.
   * `/ofertas`, `/minhas-compras`, `/conta`, `/checkout/retorno` e `/admin` bloqueiam deslogados → `/login`.
   * Alternar `PT / EN / ES` no topo muda os textos na hora e persiste após `F5`.
   * `/como-funciona` abre deslogado e logado.
2. **Auth Anti-Fake:**
   * Em `/cadastro`, testar `teste@tempmail.com` e `abc@1secmail.com` → deve bloquear no frontend e no backend (`HTTP 400`).
   * Testar senha < 8 chars ou confirmação divergente → deve rejeitar.
   * Testar e-mail válido (`@gmail.com` / `@outlook.com` / `@proton.me`) → com Supabase conectado, deve enviar link de confirmação e bloquear login antes de confirmar.
   * Testar botão **Entrar com Google** → deve redirecionar ao Google e voltar por `/auth/callback`.
3. **Catálogo (`/ofertas`):**
   * Logado como comprador, tentar abrir `/admin` → deve redirecionar para `/ofertas`.
   * Testar filtro de Estado, busca por Cidade/ZIP, ordenação, Grade de Estados (5 colunas), chips horizontais e estado vazio com botão *Limpar filtros*.
4. **Checkout & Paywall (3 Passos):**
   * Testar seleção por nome(s) e por quantidade.
   * Testar cupom inválido (erro) e cupom ativo (desconto abatido em verde).
   * **Stripe (Test Mode):** pagar com `4242 4242 4242 4242` → confirmar `HTTP 200` no webhook → confirmar pedido `pago` e item `vendido` (some do catálogo).
   * **Teste de segurança do retorno:** abrir `/checkout/retorno?orderId=<ID-PENDENTE>` manualmente → deve mostrar *"Confirmando pagamento..."*, **nunca** aprovar pela URL.
   * **Zelle:** confirmar botão bloqueado sem arquivo; enviar imagem/PDF ≤ 5 MB → pedido nasce em `aguardando_aprovacao` e item fica `reservado`.
5. **Minhas Compras (`/minhas-compras`) & Conta (`/conta`):**
   * Conferir 4 KPIs, filtros (`Todas / Pagas / Pendentes / Entregues`) e busca.
   * Em `/conta`, conferir dados bloqueados, ausência de "Quero ser vendedor", validação da troca de senha (8+ chars + 1 especial) e botão *Sair da conta*.
6. **Painel Admin (`/admin`):**
   * Entrar com `delyamzz10@gmail.com` promovido a `admin`.
   * **Pedidos:** testar *Copiar contato*, *Ver comprovante* (abre URL assinada temporária de 60s), *Aprovar Zelle* (→ `pago`/`vendido`), *Recusar Zelle* (→ `cancelado` + item volta para `disponivel`) e *Marcar entregue* (→ `entregue`).
   * **Estoque & CSV:** cadastrar 1 item manual, remover item disponível e importar 1 arquivo `.csv` com cabeçalho `nome,genero,sigla,estado,cidade,zip,preco,observacao`.
   * **Cupons:** criar cupom fixo e percentual, testar ativar/desativar.
7. **Responsividade Mobile:**
   * Inspecionar em `390px` (iPhone 14) em `/login`, `/ofertas`, Modal de Checkout e `/admin` — sem overflow horizontal.

### Fase 2 — Validação Pós-Deploy (Hostinger + Cloudflare + Live Mode)
1. Abrir `https://SEU-DOMINIO.com` e confirmar cadeado HTTPS válido.
2. No painel da Stripe (**Developers → Webhooks → Logs**), enviar um evento de teste ou fazer 1 compra real de teste e confirmar retorno **`200 OK`** (se der `403`, revisar a regra WAF da Cloudflare no item 4.2.6).
3. Testar 1 upload de comprovante Zelle em produção e confirmar que a URL direta sem assinatura retorna negado (bucket privado funcionando) e que o botão **Ver comprovante** no `/admin` abre normalmente.
4. Confirmar que o campo `observacao_admin` **nunca** aparece na resposta de `/ofertas` (inspecionando a aba Network/DevTools logado como comprador).

---

## 6. Próximas Evoluções Sugeridas (Backlog pós-v1)

1. **Trocar marca temporária:** substituir `Central Flex` pelo nome definitivo em `src/i18n/*.json`, `src/app/layout.tsx` e rodapés.
2. **Custom SMTP no Supabase:** configurar Resend ou Brevo para remover o limite de ~2 e-mails/hora do Supabase.
3. **Limpeza automática agendada de reservas (`pg_cron`):** opcionalmente agendar `select public.release_expired_reservations();` a cada 5 minutos no Supabase (hoje a liberação já ocorre automaticamente antes de toda nova reserva e na view `catalog_items`).
4. **Notificações ao Admin:** enviar alerta por e-mail ou webhook Telegram/WhatsApp para `delyamzz10@gmail.com` sempre que um pagamento Stripe for confirmado ou um comprovante Zelle for enviado.

---

## 7. Histórico de Alterações Pós-Handoff

### 2026-12-14 — Detecção automática de DDI por IP no cadastro (`/cadastro`)
* **Motivação:** substituir a lista fixa de 4 DDIs (`+1`, `+55`, `+351`, `+34`) por seleção automática do código telefônico do país de acordo com o IP do visitante, mantendo opção de troca manual entre todos os países.
* **Implementação:**
  * Criado `src/lib/phone/country-codes.ts` com 206 países/territórios (ISO alpha-2, nome e DDI) e helpers `normalizeCountryIso` / `getCountryByIso`.
  * Criado `src/lib/geo/ip-country.ts` e rota dinâmica `GET /api/geo` (`src/app/api/geo/route.ts`, `Cache-Control: no-store`) com detecção em 3 camadas:
    1. Headers de CDN no SSR (`cf-ipcountry`, `x-vercel-ip-country`, `cloudfront-viewer-country`, `x-country-code`) lidos direto em `src/app/cadastro/page.tsx`.
    2. Lookup server-side por IP público (`api.country.is` com fallback `ipwho.is` e timeout de 2,5s; em ambiente local detecta pelo IP público da máquina).
    3. Fallback client-side direto em `api.country.is` caso o proxy não repasse o IP.
  * Atualizado `src/components/auth/RegisterForm.tsx` com seletor compacto (`ISO +DDI`), dropdown nativo com todos os países e proteção contra sobrescrita caso o usuário altere o país manualmente.
  * Reforçada validação do campo `ddi` (`/^\+\d{1,4}$/`) em `src/lib/validation/auth-schemas.ts`.
