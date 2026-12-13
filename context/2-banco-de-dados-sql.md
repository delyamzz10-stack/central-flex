# Contexto 2 — Registro de SQLs e Banco de Dados (Supabase / PostgreSQL)

Este documento registra **todas as migrações SQL** criadas para o projeto **Central Flex**, mantendo o histórico exato do que deve ser executado no projeto Supabase do cliente.

> **Regra de provisionamento:** nenhum banco é criado em conta pessoal dos desenvolvedores. Os arquivos em `supabase/migrations/` devem ser executados em ordem numérica no **SQL Editor** do projeto Supabase oficial do cliente.

---

## Histórico de Migrações

| # | Arquivo | Data | Status | Resumo |
| :---: | :--- | :---: | :---: | :--- |
| 001 | [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) | 2026-12-13 | Pronto p/ executar | Schema inicial completo: tabelas, índices, view segura, funções de reserva atômica, triggers, RLS e bucket privado de comprovantes. |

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

### 3. Passo Pós-Execução (Promover Primeiro Admin)
Não existe senha fixa no banco. Após o dono do site criar sua conta pela interface, executar no SQL Editor:

```sql
update public.profiles
   set papel = 'admin'
 where email = 'email-do-dono@provedor.com';
```

---

## Como Registrar Futuras Alterações de Banco
Toda alteração estrutural futura deve:
1. Ser salva em um novo arquivo incremental (`supabase/migrations/002_<descricao>.sql`, `003_...`) — nunca editar uma migração já aplicada em produção.
2. Ter uma nova linha adicionada na tabela **Histórico de Migrações** acima com data e resumo objetivo.
