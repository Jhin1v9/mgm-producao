-- 20231223140000_roles.sql
-- Fundação: roles, factories, profiles, factory_memberships, system_user
-- Correções aplicadas:
--   1. RLS sem recursão (factory_memberships separada)
--   2. Factories sem SELECT livre (acesso via função SECURITY DEFINER)
--   3. pin_hash em coluna protegida (sem acesso direto)
--   4. system_user com configuração Supabase real
--   5. factory_memberships pra arquitetura multi-factory

-- ═══════════════════════════════════════════════════════════════
-- 1. ROLE DO SISTEMA (Supabase service_role pattern)
-- ═══════════════════════════════════════════════════════════════
-- O Supabase usa service_role pra bypassar RLS nas Edge Functions.
-- Nosso system_user segue o mesmo padrão: role NOLOGIN, acesso via Edge Functions.
-- Documentado em: 12-FLUXO-ETAPAS.md (decisão 29)

-- NOTA: No Supabase, não criamos roles custom manualmente.
-- Usamos a service_role existente + policies controladas.
-- Este comentário serve como documentação da decisão arquitetural.

-- ═══════════════════════════════════════════════════════════════
-- 2. FACTORIES (multi-tenant)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE factories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,        -- pra URL/login (ex: "ferros-planes")
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: ninguém lê factories diretamente.
-- Acesso via função SECURITY DEFINER (abaixo) que valida contexto.
ALTER TABLE factories ENABLE ROW LEVEL SECURITY;

-- Sem política de SELECT livre — acesso só via função get_user_factory()
-- Isso garante que ninguém lista todas as fábricas do sistema

-- ═══════════════════════════════════════════════════════════════
-- 3. PROFILES (estende auth.users)
-- ═══════════════════════════════════════════════════════════════
-- PIN em coluna separada, sem acesso direto via RLS.
-- Verificação só via Edge Function (server-side).
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  matricula VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN (
    'OWNER', 'CHEFE_FABRICA', 'SUPERVISOR',
    'SOLDADOR', 'OPERARIO', 'MANTIMENTO'
  )),
  photo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PIN hash em tabela separada — NUNCA exposta via RLS
CREATE TABLE profile_pins (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  pin_hash VARCHAR(255) NOT NULL,          -- Argon2id ou bcrypt
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,                -- rate limiting
  last_changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- 4. FACTORY_MEMBERSHIPS (multi-factory ready)
-- ═══════════════════════════════════════════════════════════════
-- Um usuário pode pertencer a várias fábricas.
-- A fábrica "ativa" é selecionada no login ou via header.
CREATE TABLE factory_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  factory_id UUID NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
  is_default BOOLEAN NOT NULL DEFAULT false,   -- fábrica padrão do usuário
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(profile_id, factory_id)
);

-- Índice pra busca rápida
CREATE INDEX idx_memberships_profile ON factory_memberships(profile_id);
CREATE INDEX idx_memberships_factory ON factory_memberships(factory_id);

-- ═══════════════════════════════════════════════════════════════
-- 5. FUNÇÕES AUXILIARES (SECURITY DEFINER — bypassam RLS com controle)
-- ═══════════════════════════════════════════════════════════════

-- Função: fábricas do usuário atual (via memberships)
-- Usada em todas as policies RLS — evita recursão em profiles
CREATE OR REPLACE FUNCTION get_user_factories()
RETURNS SETOF UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT factory_id
  FROM public.factory_memberships
  WHERE profile_id = auth.uid();
$$;

-- Função: fábrica ativa do usuário (default ou primeira)
CREATE OR REPLACE FUNCTION get_user_factory()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT factory_id
  FROM public.factory_memberships
  WHERE profile_id = auth.uid()
  ORDER BY is_default DESC, joined_at ASC
  LIMIT 1;
$$;

-- Função: role do usuário atual
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS VARCHAR(20)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ═══════════════════════════════════════════════════════════════
-- 6. RLS — proteção desde a criação
-- ═══════════════════════════════════════════════════════════════

-- profiles: usuário vê apenas o próprio perfil + perfis da mesma fábrica
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_select_factory" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM factory_memberships fm
      WHERE fm.profile_id = profiles.id
        AND fm.factory_id IN (SELECT get_user_factories())
    )
  );

-- profile_pins: SEM acesso direto — só via Edge Function
ALTER TABLE profile_pins ENABLE ROW LEVEL SECURITY;

-- Sem políticas de SELECT — a tabela é invisível pro cliente
-- Verificação de PIN acontece server-side (Edge Function)

-- factory_memberships: usuário vê apenas as próprias memberships
ALTER TABLE factory_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "memberships_select_own" ON factory_memberships
  FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "memberships_insert_admin" ON factory_memberships
  FOR INSERT WITH CHECK (
    get_user_role() IN ('OWNER', 'CHEFE_FABRICA')
  );

-- factories: acesso via função get_user_factories()
CREATE POLICY "factories_select_member" ON factories
  FOR SELECT USING (
    id IN (SELECT get_user_factories())
  );

-- ═══════════════════════════════════════════════════════════════
-- 7. COMENTÁRIOS DOCUMENTANDO DECISÕES
-- ═══════════════════════════════════════════════════════════════

COMMENT ON TABLE factories IS 'Fábricas do sistema (multi-tenant). Acesso via factory_memberships.';
COMMENT ON TABLE profiles IS 'Perfis de usuário. Estende auth.users. PIN em profile_pins (separado).';
COMMENT ON TABLE profile_pins IS 'Hash do PIN + rate limiting. NUNCA exposto via RLS — só Edge Functions.';
COMMENT ON TABLE factory_memberships IS 'Associação N:N usuário↔fábrica. Permite multi-factory por usuário.';
COMMENT ON FUNCTION get_user_factories() IS 'Retorna fábricas do usuário atual. Usada em policies RLS.';
COMMENT ON FUNCTION get_user_factory() IS 'Retorna fábrica ativa (default). Usada em policies RLS.';
COMMENT ON FUNCTION get_user_role() IS 'Retorna role do usuário. Usada em policies RLS.';
