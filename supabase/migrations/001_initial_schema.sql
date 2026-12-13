-- =============================================================================
-- Migration: 001_initial_schema.sql
-- Projeto:   Central Flex (v1 — Next.js + Supabase + Stripe + Zelle)
-- Data:      2026-12-13
-- Descricao: Schema inicial completo (perfis, estoque, cupons, pedidos,
--            reserva atomica com TTL, triggers, Row Level Security e Storage).
-- Execucao:  Colar e executar uma vez no SQL Editor do projeto Supabase do cliente.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. TABELAS PRINCIPAIS
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text not null unique,
  telefone text not null default '',
  papel text not null default 'comprador' check (papel in ('comprador', 'admin')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  genero text not null check (genero in ('masculino', 'feminino')),
  sigla text not null,
  estado text not null,
  cidade text not null,
  zip text not null,
  preco_centavos integer not null default 25000 check (preco_centavos > 0),
  observacao_admin text not null default '',
  status text not null default 'disponivel' check (status in ('disponivel', 'reservado', 'vendido')),
  reservado_ate timestamptz,
  reservado_por uuid references public.profiles (id) on delete set null,
  criado_em timestamptz not null default now()
);

create table if not exists public.coupons (
  codigo text primary key check (codigo = upper(trim(codigo)) and length(codigo) >= 3),
  tipo text not null check (tipo in ('fixo', 'percentual')),
  valor integer not null check (valor > 0),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  constraint coupons_percentual_valido check (tipo <> 'percentual' or valor <= 100)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  metodo text not null check (metodo in ('stripe', 'zelle')),
  stripe_session_id text unique,
  comprovante_path text not null default '',
  cupom_codigo text references public.coupons (codigo) on delete set null,
  subtotal_centavos integer not null check (subtotal_centavos >= 0),
  desconto_centavos integer not null default 0 check (desconto_centavos >= 0),
  total_centavos integer not null check (total_centavos >= 0),
  status text not null default 'pendente' check (
    status in ('pendente', 'aguardando_aprovacao', 'pago', 'entregue', 'cancelado')
  ),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete restrict,
  preco_centavos integer not null check (preco_centavos > 0),
  unique (order_id, item_id)
);

-- -----------------------------------------------------------------------------
-- 2. INDICES DE PERFORMANCE
-- -----------------------------------------------------------------------------

create index if not exists idx_items_status_estado_cidade
  on public.items (status, estado, cidade);

create index if not exists idx_items_reservado_ate
  on public.items (reservado_ate)
  where status = 'reservado';

create index if not exists idx_orders_user_criado
  on public.orders (user_id, criado_em desc);

create index if not exists idx_orders_status
  on public.orders (status, criado_em desc);

create index if not exists idx_order_items_order_id
  on public.order_items (order_id);

-- -----------------------------------------------------------------------------
-- 3. VIEW SEGURA DO CATALOGO (nunca expoe observacao_admin nem reservado_por)
-- -----------------------------------------------------------------------------

create or replace view public.catalog_items as
select
  id,
  nome,
  genero,
  sigla,
  estado,
  cidade,
  zip,
  preco_centavos,
  case
    when status = 'reservado' and reservado_ate is not null and reservado_ate < now()
      then 'disponivel'
    else status
  end as status_efetivo,
  criado_em
from public.items
where status = 'disponivel'
   or (status = 'reservado' and reservado_ate is not null and reservado_ate < now());

-- -----------------------------------------------------------------------------
-- 4. FUNCOES E TRIGGERS (perfil automatico, updated_at, reserva atomica TTL)
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and papel = 'admin'
  );
$$;

create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_atualizado_em on public.profiles;
create trigger trg_profiles_atualizado_em
before update on public.profiles
for each row execute function public.set_atualizado_em();

drop trigger if exists trg_orders_atualizado_em on public.orders;
create trigger trg_orders_atualizado_em
before update on public.orders
for each row execute function public.set_atualizado_em();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email, telefone, papel)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'telefone', ''),
    'comprador'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Libera itens com reserva expirada (TTL vencido)
create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.items
     set status = 'disponivel',
         reservado_ate = null,
         reservado_por = null
   where status = 'reservado'
     and reservado_ate is not null
     and reservado_ate < now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Reserva atomica de itens para evitar venda duplicada durante o checkout
create or replace function public.reserve_items_for_checkout(
  p_item_ids uuid[],
  p_user_id uuid,
  p_minutes integer default 10
)
returns setof public.items
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected integer;
  v_locked integer;
begin
  perform public.release_expired_reservations();

  v_expected := coalesce(array_length(p_item_ids, 1), 0);
  if v_expected = 0 then
    raise exception 'Nenhum item selecionado para reserva.';
  end if;

  select count(*)
    into v_locked
    from public.items
   where id = any(p_item_ids)
     and (
       status = 'disponivel'
       or (status = 'reservado' and reservado_por = p_user_id)
     )
   for update;

  if v_locked <> v_expected then
    raise exception 'Um ou mais itens selecionados nao estao mais disponiveis.';
  end if;

  return query
  update public.items
     set status = 'reservado',
         reservado_por = p_user_id,
         reservado_ate = now() + make_interval(mins => greatest(p_minutes, 1))
   where id = any(p_item_ids)
  returning *;
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: usuario le apenas o proprio perfil; admin le/edita todos.
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin on public.profiles
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- Items: apenas admin acessa a tabela completa (inclui observacao_admin).
-- Compradores autenticados consultam via view segura catalog_items / rotas backend.
drop policy if exists items_admin_all on public.items;
create policy items_admin_all on public.items
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Coupons: apenas admin gerencia; validacao no checkout ocorre no backend.
drop policy if exists coupons_admin_all on public.coupons;
create policy coupons_admin_all on public.coupons
  for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders: comprador ve apenas seus pedidos; admin ve e atualiza todos.
-- Criacao e mudanca para 'pago' ocorrem via backend (service_role) e webhook Stripe.
drop policy if exists orders_select_own_or_admin on public.orders;
create policy orders_select_own_or_admin on public.orders
  for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists orders_update_admin on public.orders;
create policy orders_update_admin on public.orders
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- Order items: segue visibilidade do pedido pai.
drop policy if exists order_items_select_own_or_admin on public.order_items;
create policy order_items_select_own_or_admin on public.order_items
  for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );

-- Permissoes de leitura na view segura para usuarios autenticados
grant select on public.catalog_items to authenticated;

-- -----------------------------------------------------------------------------
-- 6. STORAGE BUCKET PARA COMPROVANTES ZELLE (PRIVADO)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'comprovantes',
  'comprovantes',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

drop policy if exists comprovantes_insert_own on storage.objects;
create policy comprovantes_insert_own on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'comprovantes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists comprovantes_select_own_or_admin on storage.objects;
create policy comprovantes_select_own_or_admin on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'comprovantes'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- -----------------------------------------------------------------------------
-- 7. POS-INSTALACAO MANUAL (PROMOVER O PRIMEIRO ADMIN)
-- -----------------------------------------------------------------------------
-- Depois que o dono do site criar a conta dele normalmente pela tela de cadastro
-- ou login com Google, rode o comando abaixo substituindo pelo e-mail real dele:
--
--   update public.profiles
--      set papel = 'admin'
--    where email = 'email-do-dono@provedor.com';
