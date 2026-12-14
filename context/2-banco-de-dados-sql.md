# Contexto 2 — Registro de SQLs e Banco de Dados (Supabase / PostgreSQL)

Este documento registra **todas as migrações SQL** criadas para o projeto **Central Flex**, mantendo o histórico exato do que deve ser executado no projeto Supabase do cliente.

> **Regra de provisionamento:** nenhum banco é criado em conta pessoal dos desenvolvedores. Os arquivos em `supabase/migrations/` devem ser executados em ordem numérica no **SQL Editor** do projeto Supabase oficial do cliente.

---

## Histórico de Migrações

| # | Arquivo | Data | Status | Resumo |
| :---: | :--- | :---: | :---: | :--- |
| 001 | [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) | 2026-12-13 | Executado no Supabase | Schema inicial completo: tabelas, índices, view segura, funções de reserva atômica, triggers, RLS e bucket privado de comprovantes. |
| 002 | [`supabase/migrations/002_revoke_anon_catalog_view.sql`](../supabase/migrations/002_revoke_anon_catalog_view.sql) | 2026-12-14 | Pronto p/ executar | Revoga leitura anônima (`anon`/`public`) da view `catalog_items`, restringindo acesso a usuários `authenticated`. |

---

## Detalhamento da Migração `001_initial_schema.sql`

### 1. Tabelas Criadas
* **`public.profiles`** — Espelho de `auth.users` com `nome`, `email`, `telefone` e `papel` (`comprador` | `admin`). Criado automaticamente via trigger `on_auth_user_created` sempre como `comprador` (impede auto-promoção).
* **`public.items`** — Estoque de vagas/ofertas com `nome`, `genero` (`masculino` | `feminino`), `sigla`, `estado`, `cidade`, `zip`, `preco_centavos`, `observacao_admin` (uso interno exclusivo do Admin), `status` (`disponivel` | `reservado` | `vendido`), `reservado_ate` e `reservado_por`.
* **`public.coupons`** — Cupons de desconto (`codigo` em caixa alta, `tipo` fixo em centavos ou percentual `1..100`, `valor`, `ativo`).
* **`public.orders`** — Pedidos com `user_id`, `metodo` (`stripe` | `zelle`), `stripe_session_id` (único), `comprovante_path`, `cupom_codigo`, `subtotal_centavos`, `desconto_centavos`, `total_centavos` e `status` (`pendente` | `aguardando_aprovacao` | `pago` | `entregue` | `cancelado`).
* **`public.order_items`** — Relação `N:N` entre pedido e itens, permitindo carrinho com 1 ou vários itens e desconto aplicado corretamente sobre o pedido completo.

### 2. Segurança e Integridade
* **View `public.catalog_items`:** expõe somente os campos públicos do catálogo e recalcula reservas expiradas — nunca expõe `observacao_admin` nem `reservado_por`.
* **Função `public.reserve_items_for_checkout(...)`:** aplica bloqueio transacional (`FOR UPDATE`) e reserva atômica com TTL padrão de 10 minutos para evitar venda duplicada do mesmo item.
* **Função `public.release_expired_reservations()`:** devolve itens com reserva expirada para `disponivel`.
* **Row Level Security (RLS):** ativada em todas as 5 tabelas e no bucket privado `comprovantes` (`storage.objects`). Mudanças para `pago` ocorrem exclusivamente no backend autenticado via Webhook assinado da Stripe ou aprovação do Admin.

### 3. Checklist do Painel Supabase (Além do SQL)
Conta principal configurada: `delyamzz10@gmail.com`

1. **Conferir execução da migração `001`:**
   * **Table Editor:** 5 tabelas (`profiles`, `items`, `coupons`, `orders`, `order_items`) com **RLS Enabled**.
   * **Storage → Buckets:** bucket `comprovantes` criado como **Private** (`public = false`).
   * **Database → Views:** `catalog_items` criada.
   * **Database → Functions:** `is_admin`, `handle_new_user`, `release_expired_reservations`, `reserve_items_for_checkout`.
2. **Authentication → Providers → Email:** manter **Confirm email** ativado.
3. **Authentication → URL Configuration:**
   * **Site URL:** `http://localhost:3000` (local) ou `https://SEU-DOMINIO.com` (produção).
   * **Redirect URLs:** adicionar `http://localhost:3000/auth/callback` e `https://SEU-DOMINIO.com/auth/callback`.
4. **Authentication → Providers → Google:** ativar usando `Client ID` e `Client Secret` do Google Cloud Console (`delyamzz10@gmail.com`) com a Callback URL do Supabase.
5. **Authentication → SMTP Settings (antes de produção real):** configurar Custom SMTP (Resend ou Brevo) para superar o limite padrão do Supabase (~2 e-mails/hora).
6. **Project Settings → API:** copiar `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` para `.env.local` / Hostinger (nunca commitar).

### 4. Passo Pós-Execução (Promover Primeiro Admin)
Não existe senha fixa no banco. Após criar a conta **`delyamzz10@gmail.com`** pela tela `/cadastro` ou Login com Google, executar no SQL Editor:

```sql
update public.profiles
   set papel = 'admin'
 where email = 'delyamzz10@gmail.com';
```

*(Para o passo a passo completo de Stripe, Hostinger + Cloudflare Free e roteiro de testes, ver [`context/3-handoff-paywall-infra-testes.md`](3-handoff-paywall-infra-testes.md).)*

---

## Como Registrar Futuras Alterações de Banco
Toda alteração estrutural futura deve:
1. Ser salva em um novo arquivo incremental (`supabase/migrations/002_<descricao>.sql`, `003_...`) — nunca editar uma migração já aplicada em produção.
2. Ter uma nova linha adicionada na tabela **Histórico de Migrações** acima com data e resumo objetivo.
