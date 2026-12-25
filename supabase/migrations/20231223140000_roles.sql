-- 20231223140000_roles.sql
-- Fundação: roles, factories, profiles, factory_memberships, app_runtime, token hook
-- Revisão owner 2026-12-25 (auditoria pré-swarm):
--   1. Role app_runtime criada (NOLOGIN, privilégios mínimos) — resolve a
--      contradição "não criamos roles custom" vs contrato Fase B (B12)
--   2. Helpers alinhados ao contrato de autenticação:
--      - auth.user_factory() / auth.user_role() / auth.user_profile_id() (JWT)
--      - public.get_active_factory(p_profile_id UUID) — ordenação determinística
--        is_default DESC NULLS LAST, joined_at ASC, factory_id ASC
--   3. custom_access_token_hook incluído (claims app_role/factory_id/profile_id
--      em app_metadata; rejeita usuário sem perfil ou sem fábrica)
--   4. profiles.role: 6 papéis oficiais — PARCEIRO NÃO é papel (14-PARCEIROS.md)
--   5. factory_memberships: escrita SOMENTE via fluxo privilegiado
--      (REVOKE INSERT/UPDATE/DELETE de authenticated; Edge Function gerencia)
--   6. RLS sem recursão + policies dedicadas ao app_runtime
--   7. memberships_select_factory — visibilidade de memberships da fábrica ativa (A)
--   8. Hook rejeita perfil inativo; get_active_factory só retorna fábrica ativa (B)
--   9. ALTER ROLE com atributos seguros mesmo se a role preexistir (C)
--  10. CREATE no schema só temporário p/ transferência de ownership (D)
--  11. GRANT/REVOKE SQL explícitos das tabelas (E)
--  12. search_path = '' também nos helpers JWT (F)
--  13. GRANT+policy factories p/ app_runtime (JOIN de get_active_factory)
--  14. EXECUTE de get_active_factory explicitado para service_role (Edge Function)
--  15. GRANT por coluna em profiles (sem matrícula) e memberships (sem is_default/joined_at)
--  16. GRANT explícito SELECT/INSERT/UPDATE de profile_pins para service_role
--  17. REVOKE SELECT de tabela antes dos GRANTs por coluna (default privileges)
--  18. REVOKE ALL em profile_pins (PIN invisível p/ cliente; service_role controlado)
--  19. DECISÃO B (owner 2026-12): auth.is_current_context_active() — bloqueio
--      imediato de perfil/fábrica desativados, sem esperar expiração do JWT;
--      integrada nas 5 policies de SELECT autenticadas
--  20. app_runtime com USAGE+EXECUTE no schema auth (chama auth.jwt() no
--      corpo SECURITY DEFINER) + CREATE temporário p/ transferência de ownership
--  21. Função SECURITY DEFINER owner app_runtime, EXECUTE só p/ authenticated
--      (sem recursão RLS — lê via policies app_runtime incondicionais)
--  22. CREATE ROLE idempotente via DO (roles sobrevivem a db reset) (revisão owner)
--  23. Verificação de contexto como subconsulta escalar (SELECT ...) nas 5
--      policies — avaliada uma vez por consulta, não por linha (revisão owner)
--  24. DO com END; correto (sintaxe PL/pgSQL) + atributos completos da role:
--      NOCREATEDB, NOCREATEROLE, NOREPLICATION (revisão owner)
--  25. REVOKE EXECUTE explícito de service_role/supabase_auth_admin nas funções
--      hook e is_current_context_active — contrato de permissões inequívoco
--  26. EXECUTE de get_active_factory() para app_runtime (proprietário do hook
--      SECURITY DEFINER chama-a internamente) — sem isto o hook falha no JWT

-- ═══════════════════════════════════════════════════════════════
-- 1. ROLES (app_runtime + acesso do auth admin)
-- ═══════════════════════════════════════════════════════════════
-- app_runtime: role dedicada de runtime — sem LOGIN, sem SUPERUSER, sem BYPASSRLS.
-- Dona das funções SECURITY DEFINER. Privilégios mínimos (contrato Fase B).
-- Idempotente: roles existem ao nível do CLUSTER e podem sobreviver a um
-- supabase db reset. CREATE ROLE falharia na 2ª execução; o DO garante que
-- a role existe e o ALTER corrige os atributos mesmo se já existisse (C).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_roles
    WHERE rolname = 'app_runtime'
  ) THEN
    CREATE ROLE app_runtime;
  END IF;
END;
$$;
ALTER ROLE app_runtime
  NOLOGIN
  NOSUPERUSER
  NOCREATEDB
  NOCREATEROLE
  NOREPLICATION
  NOBYPASSRLS
  NOINHERIT;

GRANT USAGE ON SCHEMA public TO app_runtime;
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;  -- hook resolver a função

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

-- Sem política de SELECT livre — acesso só via auth.user_factory()
ALTER TABLE factories ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════
-- 3. PROFILES (estende auth.users) — 6 papéis oficiais
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  matricula VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  -- 6 papéis de autorização. PARCEIRO NÃO é papel — é relação operacional
  -- pública entre trabalhadores (ver docs/02-experience/14-PARCEIROS.md)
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

-- Acesso do backend (Edge Function) — contrato explícito, não depende de defaults
-- do projeto Supabase. Cliente autenticado NÃO recebe privilégio algum.
GRANT SELECT, INSERT, UPDATE ON public.profile_pins TO service_role;
-- Revoga qualquer privilégio de tabela preexistente (default privileges):
-- sem isto, hashes de PIN poderiam vazar via SELECT de tabela.
REVOKE ALL ON public.profile_pins FROM PUBLIC, anon, authenticated;

-- ═══════════════════════════════════════════════════════════════
-- 4. FACTORY_MEMBERSHIPS (multi-factory ready)
-- ═══════════════════════════════════════════════════════════════
CREATE TABLE factory_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  factory_id UUID NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
  is_default BOOLEAN NOT NULL DEFAULT false,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(profile_id, factory_id)
);

CREATE INDEX idx_memberships_profile ON factory_memberships(profile_id);
CREATE INDEX idx_memberships_factory ON factory_memberships(factory_id);

-- app_runtime precisa ler memberships, profiles E factories (get_active_factory JOIN)
GRANT SELECT ON public.factory_memberships TO app_runtime;
GRANT SELECT ON public.profiles TO app_runtime;
GRANT SELECT ON public.factories TO app_runtime;

-- Privilégios SQL explícitos (E) — policies RLS não substituem GRANTs.
-- ATENÇÃO: GRANT por coluna NÃO restringe um privilégio SELECT de TABELA
-- preexistente (ex.: default privileges do Supabase). Revogar primeiro.
REVOKE SELECT ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON public.factory_memberships FROM PUBLIC, anon, authenticated;
-- profiles: GRANT por coluna — matrícula e timestamps FICAM FORA da leitura
-- geral (revisão owner); a app obtém a própria matrícula via fluxo próprio.
GRANT SELECT ON public.factories TO authenticated;
GRANT SELECT (id, full_name, role, photo_url, is_active)
  ON public.profiles TO authenticated;
GRANT SELECT (id, profile_id, factory_id)
  ON public.factory_memberships TO authenticated;
-- Escrita privilegiada de memberships: backend (Edge Function via service_role)
GRANT INSERT, UPDATE, DELETE ON public.factory_memberships TO service_role;
-- Revogação explícita de escrita do cliente
REVOKE INSERT, UPDATE, DELETE ON public.factory_memberships FROM PUBLIC, anon, authenticated;

-- ═══════════════════════════════════════════════════════════════
-- 5. HELPERS DE AUTORIZAÇÃO (JWT — usados nas policies RLS)
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION auth.user_profile_id()
RETURNS UUID
LANGUAGE sql STABLE
SET search_path = '' AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'profile_id')::UUID;
$$;

CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT
LANGUAGE sql STABLE
SET search_path = '' AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'app_role';
$$;

CREATE OR REPLACE FUNCTION auth.user_factory()
RETURNS UUID
LANGUAGE sql STABLE
SET search_path = '' AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'factory_id')::UUID;
$$;

-- ═══════════════════════════════════════════════════════════════
-- 6. FÁBRICA ATIVA (SECURITY DEFINER — usada no login/Edge Functions)
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.get_active_factory(p_profile_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT fm.factory_id
  FROM public.factory_memberships fm
  JOIN public.factories f ON f.id = fm.factory_id
  WHERE fm.profile_id = p_profile_id
    AND f.is_active = true
  ORDER BY fm.is_default DESC NULLS LAST, fm.joined_at ASC, fm.factory_id ASC
  LIMIT 1;
$$;

-- Transferência de ownership: CREATE é temporário (requisito do PostgreSQL),
-- revogado logo após — sem privilégio permanente desnecessário (D)
GRANT CREATE ON SCHEMA public TO app_runtime;
ALTER FUNCTION public.get_active_factory(UUID) OWNER TO app_runtime;
REVOKE EXECUTE ON FUNCTION public.get_active_factory(UUID) FROM PUBLIC, anon, authenticated;
-- app_runtime (proprietário do hook SECURITY DEFINER) precisa de EXECUTE:
-- a verificação de permissões dentro do hook acontece com os privilégios do
-- proprietário da função, não do chamador (correção owner 2026-12-25)
GRANT EXECUTE ON FUNCTION public.get_active_factory(UUID) TO app_runtime;
-- Edge Function login-operator (service_role) chama após verify_pin
GRANT EXECUTE ON FUNCTION public.get_active_factory(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_active_factory(UUID) TO supabase_auth_admin;

-- ═══════════════════════════════════════════════════════════════
-- 7. CUSTOM ACCESS TOKEN HOOK (claims em app_metadata)
-- ═══════════════════════════════════════════════════════════════
-- NOTA DE SEGURANÇA — comportamento de sessões já emitidas:
-- O hook abaixo bloqueia EMISSÃO e RENOVAÇÃO de JWT para perfil inativo
-- (is_active) ou fábrica desativada. Porém, um JWT JÁ EMITIDO permanece
-- válido até expirar — as policies atuais não re-verificam is_active da
-- fábrica além do factory_id do claim. Opções:
--   (A) Aceitar a janela até expiração + documentar prazo máximo e
--       procedimento de revogação manual (revoke sessions no dashboard);
--   (B) Implementar checagem de profiles.is_active / factories.is_active
--       adicional nas policies de dados (bloqueio imediato, custo por query).
-- DECISÃO DO OWNER (2026-12): opção B implementada na secção 8 —
-- auth.is_current_context_active() aplicada nas policies de SELECT.
-- Limitação: bloqueia acesso a DADOS; não revoga JWT nem altera app_role
-- (claims só mudam na próxima emissão/renovação pelo hook).
-- Configuração manual pendente (dashboard Supabase):
-- Authentication > Hooks > Custom Access Token Hook = public.custom_access_token_hook
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_claims JSONB;
  v_profile_id UUID;
  v_app_role TEXT;
  v_factory_id UUID;
  v_is_active BOOLEAN;
BEGIN
  v_user_id := (event ->> 'user_id')::UUID;
  v_claims := event -> 'claims';

  -- Busca profile vinculado ao auth user (mesmo UUID)
  SELECT p.id, p.role, p.is_active INTO v_profile_id, v_app_role, v_is_active
  FROM public.profiles AS p
  WHERE p.id = v_user_id;

  -- ERRO: profile não encontrado — não emitir JWT
  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'Profile não encontrado para user_id: %', v_user_id
      USING ERRCODE = 'P0001';
  END IF;

  -- ERRO: perfil desativado — não renovar nem emitir JWT (revisão owner A/B)
  IF v_is_active IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'Perfil inativo: %', v_user_id
      USING ERRCODE = 'P0001';
  END IF;

  -- Busca fábrica ativa (mesma regra do login)
  v_factory_id := public.get_active_factory(v_profile_id);

  -- ERRO: sem fábrica — não emitir JWT
  IF v_factory_id IS NULL THEN
    RAISE EXCEPTION 'Usuário sem fábrica associada: %', v_profile_id
      USING ERRCODE = 'P0001';
  END IF;

  -- Adiciona claims em app_metadata (preserva os existentes)
  v_claims := jsonb_set(
    v_claims,
    '{app_metadata}',
    COALESCE(v_claims -> 'app_metadata', '{}'::jsonb) || jsonb_build_object(
      'app_role', v_app_role,
      'factory_id', v_factory_id,
      'profile_id', v_profile_id
    )
  );

  -- Retorna o EVENTO completo com claims modificados
  event := jsonb_set(event, '{claims}', v_claims);
  RETURN event;
END;
$$;

ALTER FUNCTION public.custom_access_token_hook(JSONB) OWNER TO app_runtime;
REVOKE CREATE ON SCHEMA public FROM app_runtime;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;

-- ═══════════════════════════════════════════════════════════════
-- 8. DECISÃO B — BLOQUEIO IMEDIATO DE CONTEXTO DESATIVADO
-- ═══════════════════════════════════════════════════════════════
-- Verifica, a cada query sujeita a RLS: perfil ativo + fábrica ativa +
-- associação válida. SECURITY DEFINER owner app_runtime lê via policies
-- app_runtime_read_* — sem recursão RLS. STABLE: custo por query aceite
-- (decisão owner). Registada em docs/04-data-security/02-AUTHENTICATION-SECURITY.md.
CREATE OR REPLACE FUNCTION auth.is_current_context_active()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.factory_memberships fm
      ON fm.profile_id = p.id
     AND fm.factory_id = (auth.jwt() -> 'app_metadata' ->> 'factory_id')::UUID
    JOIN public.factories f ON f.id = fm.factory_id
    WHERE p.id = (auth.jwt() -> 'app_metadata' ->> 'profile_id')::UUID
      AND p.is_active = true
      AND f.is_active = true
  );
$$;

-- app_runtime precisa de USAGE no schema auth e EXECUTE em auth.jwt():
-- o corpo SECURITY DEFINER executa com privilégios do proprietário, que
-- chama auth.jwt() internamente. Permissões específicas, sem acesso às
-- tabelas de autenticação (correção owner 2026-12-25).
GRANT USAGE ON SCHEMA auth TO app_runtime;
GRANT EXECUTE ON FUNCTION auth.jwt() TO app_runtime;
-- CREATE é temporário: requisito do PostgreSQL para transferir ownership
-- de uma função dentro do schema auth (mesmo padrão da secção 6).
GRANT CREATE ON SCHEMA auth TO app_runtime;
ALTER FUNCTION auth.is_current_context_active() OWNER TO app_runtime;
REVOKE CREATE ON SCHEMA auth FROM app_runtime;
REVOKE EXECUTE ON FUNCTION auth.is_current_context_active()
  FROM PUBLIC, anon, service_role, supabase_auth_admin;
GRANT EXECUTE ON FUNCTION auth.is_current_context_active() TO authenticated;

-- ═══════════════════════════════════════════════════════════════
-- 9. RLS — proteção desde a criação
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid()
       AND (SELECT auth.is_current_context_active()));

CREATE POLICY "profiles_select_factory" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM factory_memberships fm
      WHERE fm.profile_id = profiles.id
        AND fm.factory_id = auth.user_factory()
    ) AND (SELECT auth.is_current_context_active())
  );

-- DECISÃO B: as 5 policies autenticadas exigem contexto ativo. As
-- app_runtime_read_* ficam INCONDICIONAIS de propósito — são o caminho de
-- leitura de auth.is_current_context_active() (sem recursão RLS).

-- app_runtime precisa ler profiles para o hook (sem BYPASSRLS)
CREATE POLICY "app_runtime_read_profiles" ON profiles
  FOR SELECT TO app_runtime USING (true);

-- profile_pins: SEM acesso direto — só via Edge Function
ALTER TABLE profile_pins ENABLE ROW LEVEL SECURITY;
-- Sem políticas de SELECT — a tabela é invisível pro cliente

ALTER TABLE factory_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "memberships_select_own" ON factory_memberships
  FOR SELECT USING (profile_id = auth.uid()
       AND (SELECT auth.is_current_context_active()));

-- Visibilidade de memberships da fábrica ativa: sustenta profiles_select_factory
-- e a decisão de visibilidade operacional pública entre trabalhadores.
-- NÃO expõe PINs nem dados privados (14-PARCEIROS.md).
CREATE POLICY "memberships_select_factory" ON public.factory_memberships
  FOR SELECT TO authenticated
  USING (factory_id = (SELECT auth.user_factory())
         AND (SELECT auth.is_current_context_active()));

-- app_runtime precisa ler memberships para get_active_factory (sem BYPASSRLS)
CREATE POLICY "app_runtime_read_memberships" ON factory_memberships
  FOR SELECT TO app_runtime USING (true);

-- factories: RLS ativo exige policy para app_runtime ler no JOIN (revisão owner 1)
CREATE POLICY "app_runtime_read_factories" ON public.factories
  FOR SELECT TO app_runtime USING (true);

-- ESCREVER memberships: SOMENTE via fluxo privilegiado (Edge Function/service).
-- Sem policy de INSERT/UPDATE/DELETE para authenticated — bloqueia associação
-- indevida entre fábricas por OWNER/CHEFE de outra fábrica (regra owner 2026-12-25).
-- (O REVOKE explícito está na seção 4, junto dos GRANTs da tabela.)

-- factories: acesso via fábrica ativa do JWT
CREATE POLICY "factories_select_member" ON factories
  FOR SELECT USING (id = auth.user_factory()
       AND (SELECT auth.is_current_context_active()));

-- ═══════════════════════════════════════════════════════════════
-- 10. COMENTÁRIOS DOCUMENTANDO DECISÕES
-- ═══════════════════════════════════════════════════════════════

COMMENT ON TABLE factories IS 'Fábricas do sistema (multi-tenant). Acesso via factory_memberships.';
COMMENT ON TABLE profiles IS 'Perfis de usuário. 6 papéis oficiais; PARCEIRO é relação operacional, não papel. PIN em profile_pins (separado).';
COMMENT ON TABLE profile_pins IS 'Hash do PIN + rate limiting. NUNCA exposto via RLS — só Edge Functions.';
COMMENT ON TABLE factory_memberships IS 'Associação N:N usuário↔fábrica. Leitura própria; escrita só via fluxo privilegiado.';
COMMENT ON FUNCTION public.get_active_factory(UUID) IS 'Fábrica ativa: is_default DESC NULLS LAST, joined_at ASC, factory_id ASC.';
COMMENT ON FUNCTION public.custom_access_token_hook(JSONB) IS 'Adiciona app_role/factory_id/profile_id em app_metadata; rejeita sem perfil/fábrica.';
