# Contexto 4 — Pendências, Próximos Passos e Evoluções Futuras

**Data:** 2026-12-14**Complementa:** [`context/3-handoff-paywall-infra-testes.md`](3-handoff-paywall-infra-testes.md) e [`docs/SETUP_CLIENTE.md`](../docs/SETUP_CLIENTE.md)**Guia técnico do Paywall:** [`.agent/workflows/opsx-monetize.md`](../.agent/workflows/opsx-monetize.md)

> **Diretriz para a IA do próximo desenvolvedor:** leia este arquivo junto com `context/2-banco-de-dados-sql.md` e `context/3-handoff-paywall-infra-testes.md` antes de alterar qualquer código. **Nunca** versione `.env`, `.env.local` nem cole chaves/tokens em código ou documentação.

---

## 1. Atualização de Estado Recente (2026-12-14)

Além do que está documentado em `context/3`, os seguintes ajustes já foram aplicados e validados (`npm run typecheck` + `npm run build` verdes com 27 rotas):

* **Paleta atualizada (identidade própria):** a cor de destaque deixou de ser dourada (`#d4a24c`) e passou a ser **Verde-Água** (`#2dd4bf` principal / `#5eead4` suave / texto `#04201c` sobre botões) em `src/app/globals.css`.
* **Tela de Login / Cadastro:**
  * Botão **Entrar / Cadastrar com Google** agora usa fundo **branco** (`#ffffff`, texto `#1f1f1f`) no modo escuro.
  * Removido o texto *"Conexão protegida e monitorada pelo ADM"* de `AuthShell.tsx`.
* **Página `/como-funciona`:** reescrita 100% focada no **comprador** (4 passos de compra + 4 pilares de como os dados protegem o comprador), traduzida em `PT-BR`, `EN` e `ES`, sem expor detalhes internos de admin ou arquitetura.

---

## 2. Pendências Imediatas

### 2.1 Combo Hostinger + Cloudflare Free (Hospedagem e Domínio)

**O que precisa ser feito pelo colega (e como a IA dele deve orientar):**

1. **Contratar/configurar a Hostinger (única hospedagem paga):**
   * Garantir que seja plano **Hostinger Node.js Web App** (Business/Cloud) ou **VPS** com Node.js 20+. **Não** usar hospedagem compartilhada comum de PHP/HTML (não suporta Next.js SSR nem rotas `/api/*`).
   * Configurar build `npm run build` e start `npm run start`.
   * Se usar **VPS + Nginx**, garantir `client_max_body_size 10M;` no Nginx para permitir uploads de comprovantes Zelle (até 5 MB).
   * Preencher todas as variáveis de ambiente listadas em `.env.example` no painel da Hostinger (ou `.env.local` na VPS).
2. **Colocar a Cloudflare Free ($0) na frente da Hostinger:**
   * Adicionar o domínio no plano **Free** da Cloudflare, apontando registro `A` (`@`) e `www` para o IP da Hostinger com proxy ligado (**Proxied / nuvem laranja**).
   * Trocar os 2 nameservers na Hostinger para os da Cloudflare.
   * Ativar **SSL/TLS → Full (strict)**, **Always Use HTTPS** e **Bot Fight Mode**.
   * **Passo crítico (obrigatório):** criar a regra WAF **Skip** para `URI Path equals /api/webhooks/stripe` (detalhada em `context/3`, seção 4.2.6) para que a Cloudflare nunca bloqueie webhooks da Stripe com captcha/`403`.

---

### 2.2 Finalizar e Validar o Paywall Gate + Stripe (e Zelle)

**Importante para a IA do colega:** toda a implementação do Paywall Gate **já existe no código** (`src/lib/checkout/pricing.ts`, `src/lib/checkout/order-service.ts`, `/api/checkout/coupon`, `/api/checkout/stripe`, `/api/webhooks/stripe`, `/api/checkout/zelle` e `/checkout/retorno`). O que falta é **conectar as chaves reais, testar o webhook e validar a virada para produção**:

1. **Auditoria das variáveis já presentes em `.env` local (não versionado):**
   * Já foram preenchidas localmente: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY` e `STRIPE_PUBLIC_KEY`.
   * **Atenção — ajustar 3 pontos no ambiente antes de rodar em produção/teste real:**
     1. O código e `.env.example` esperam **`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`** (no `.env` local está nomeada como `STRIPE_PUBLIC_KEY` — renomear ou mapear ao copiar para `.env.local`/Hostinger).
     2. Conferir **`NEXT_PUBLIC_APP_URL`**: deve ser exatamente `http://localhost:3000` em testes locais e `https://SEU-DOMINIO.com` em produção (sem barra final extra e sem caminho sobrando).
     3. Preencher as variáveis que ainda faltam:
        * **`STRIPE_WEBHOOK_SECRET`** (`whsec_...` — gerada pela Stripe CLI em testes ou pelo Webhook Endpoint na Stripe em produção).
        * **`NEXT_PUBLIC_ZELLE_RECIPIENT_NAME`** e **`NEXT_PUBLIC_ZELLE_RECIPIENT_CONTACT`** (nome e e-mail/telefone do Zelle da conta do cliente).
2. **Validar Stripe em Modo Teste antes de ir para Live Mode:**
   * Executar `supabase/migrations/001_initial_schema.sql` no Supabase (se ainda não executado) e promover o e-mail admin em `public.profiles`.
   * Rodar `stripe listen --forward-to http://localhost:3000/api/webhooks/stripe`, colocar o `whsec_...` gerado em `STRIPE_WEBHOOK_SECRET` e testar uma compra com o cartão de teste `4242 4242 4242 4242`.
   * Confirmar: (a) webhook retorna `200 OK`, (b) pedido muda automaticamente para `pago`, (c) item muda para `vendido` e some de `/ofertas`, (d) abrir `/checkout/retorno?orderId=<ID-PENDENTE>` manualmente **não** aprova o pedido.
3. **Virar Stripe para Live Mode (Produção):**
   * Trocar para chaves `pk_live_...` / `sk_live_...` na Hostinger.
   * Cadastrar webhook `https://SEU-DOMINIO.com/api/webhooks/stripe` na Stripe com exatamente 2 eventos (`checkout.session.completed` e `checkout.session.expired`) e copiar o `whsec_...` de produção para `STRIPE_WEBHOOK_SECRET`.
4. **Validar trilho Zelle:**
   * Testar envio de comprovante (JPG/PNG/WEBP/PDF até 5 MB) → verificar no `/admin` se o botão **Ver comprovante** gera URL assinada temporária de 60s e se **Aprovar** (`pago`/`vendido`) e **Recusar** (`cancelado`/`disponivel`) atualizam o banco corretamente.
5. **Regras invioláveis (não quebrar durante ajustes):**
   * Nunca aceitar preço/desconto vindos do frontend (`pricing.ts` calcula em centavos no servidor).
   * Nunca substituir `await request.text()` por `await request.json()` em `src/app/api/webhooks/stripe/route.ts`.
   * Nunca aprovar pedidos dentro de `src/app/checkout/retorno/page.tsx`.
   * Nunca tornar público o bucket `comprovantes` no Supabase Storage.

---

### 2.3 Eventuais Bugs e Verificação Pós-Conexão (Troubleshooting para a IA do Colega)

Caso surja algum comportamento inesperado ao sair do Modo Preview Local para o ambiente conectado (Supabase + Stripe + Hostinger/Cloudflare), checar primeiro esta lista:

| Sintoma possível                                            | Causa mais provável                                                                                     | Onde checar / corrigir                                                                                                     |
| :----------------------------------------------------------- | :------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| App continua abrindo em *Modo Preview Local*               | `NEXT_PUBLIC_SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_ANON_KEY` vazias ou carregadas no arquivo errado | Conferir `.env.local` (Next.js prioriza `.env.local`) ou variáveis da Hostinger e reiniciar o servidor.               |
| Webhook da Stripe retorna `400` (*Assinatura inválida*) | `STRIPE_WEBHOOK_SECRET` errado (ex.: segredo de Test Mode em Live Mode) ou proxy alterando corpo       | Conferir `whsec_...` exato do endpoint ativo na Stripe e manter `request.text()` intacto.                              |
| Webhook da Stripe retorna `403` em produção              | Cloudflare WAF / Bot Fight Mode bloqueando POST externo                                                  | Aplicar a regra WAF `Skip` para `/api/webhooks/stripe` (`context/3`, seção 4.2.6).                                 |
| Login com Google dá erro de `redirect_uri_mismatch`       | Callback URL não cadastrada no Google Cloud ou no Supabase                                              | Conferir `https://<REF>.supabase.co/auth/v1/callback` no Google e `https://SEU-DOMINIO.com/auth/callback` no Supabase. |
| E-mails de confirmação de cadastro param de chegar         | Limite baixo (~2 e-mails/hora) do SMTP padrão do Supabase                                               | Configurar Custom SMTP (Resend ou Brevo) em **Supabase → Authentication → SMTP Settings**.                         |
| Upload de comprovante Zelle falha com `413` em VPS         | Limite padrão de 1 MB do Nginx                                                                          | Definir `client_max_body_size 10M;` no bloco `server` do Nginx.                                                        |
| Erro de build com pasta `.next` em cache                   | Alternância entre `npm run dev` e `npm run build`                                                   | Apagar `.next` e rodar `npm run typecheck && npm run build`.                                                           |

*(Após qualquer correção, sempre rodar `npm run typecheck` e `npm run build` antes de subir na `main`.)*

---

## 3. Evoluções Futuras (Backlog pós-lançamento v1)

### 3.1 Modo Claro (Light Mode) + Alternador de Tema

* **Status:** Pendente (v1 lançada em Dark Mode Carbon Minimalist + Verde-Água).
* **Requisitos definidos:**
  * Adicionar alternador de tema (Escuro / Claro) persistido em `localStorage`/cookie.
  * Ajustar superfícies, bordas e contrastes WCAG AA mantendo a identidade em verde-água (`#0f766e` / `#0d9488` no modo claro para alto contraste sobre fundo claro).
  * **Botão "Entrar / Cadastrar com Google":**
    * No **Modo Escuro (atual):** fundo **branco** (`#ffffff`) com texto escuro (`#1f1f1f`).
    * No **Modo Claro (futuro):** fundo **azul** padrão Google (`#1a73e8`) com texto branco (`#ffffff`).

### 3.2 Troca do Nome Temporário da Marca

* **Status:** Aguardando definição do cliente.
* **Escopo:** substituir `"CENTRAL FLEX"` em `src/i18n/*.json`, `src/app/layout.tsx` e rodapés de `src/app/**/page.tsx`.
