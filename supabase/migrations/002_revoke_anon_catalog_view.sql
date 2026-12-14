-- =============================================================================
-- Migration: 002_revoke_anon_catalog_view.sql
-- Projeto:   Central Flex (v1 — Next.js + Supabase)
-- Data:      2026-12-14
-- Descricao: Remove leitura anonima (anon/public) da view catalog_items,
--            mantendo acesso apenas para usuarios autenticados (authenticated).
--            A view permanece Security Definer de forma intencional para
--            ocultar observacao_admin e reservado_por da tabela items.
-- =============================================================================

revoke all on public.catalog_items from anon, public;
grant select on public.catalog_items to authenticated;
