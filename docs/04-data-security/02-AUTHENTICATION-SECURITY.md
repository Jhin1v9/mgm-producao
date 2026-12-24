# 02-AUTHENTICATION-SECURITY.md — Autenticação e Segurança

> **Status:** ✅ APROVADO — arquitetura validada com documentação oficial Supabase
> **Última atualização:** 2026-12-24
> **Decisão do owner:** PIN primeiro no MVP; WebAuthn na Fase 2 (não substitui PIN)

---

## Arquitetura final escolhida

| Aspecto | Decisão | Referência |
|---|---|---|
| **Validação do PIN** | Edge Function `login-operator` | Server-side only |
| **Emissão de sessão** | `auth.admin.generateLink()` → `verifyOtp()` | [Supabase Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-generatelink) |
| **Renovação de sessão** | Automática via Supabase Client | [User Sessions](https://supabase.com/docs/guides/auth/sessions) |
| **Claims de autorização** | Custom Access Token Hook | [Custom Access Token Hook](https://supabase.com/docs/guides/auth/custom-access-token-hook) |
| **Armazenamento de PIN** | `profile_pins` (tabela separada) | Migração 0001 |
| **Claims no JWT** | `app_metadata` (só admin edita) | [User Metadata vs App Metadata](https://supabase.com/docs/guides/auth/managing-user-data) |

---

## Por que esta arquitetura?

### Problema: PIN não é senha de email

O Supabase Auth foi projetado para email/senha ou OAuth. Nosso PIN é um segredo curto (4-6 dígitos) que não funciona como senha de email diretamente.

### Solução: Email interno + PIN como senha

Cada operário tem um **email interno** gerado na migração: `{matricula}@tasukete.internal`. O PIN é a "senha" desse email interno. Isso permite usar o fluxo nativo do Supabase.

---

## Sequência completa: PIN → Sessão

```
┌─────────┐     ┌──────────────────┐     ┌─────────────┐     ┌─────────────┐
│  Client  │     │ Edge Function     │     │  PostgreSQL  │     │ Supabase    │
│  (PWA)   │     │ login-operator    │     │              │     │ Auth        │
└─────────┘     └──────────────────┘     └─────────────┘     └─────────────┘
     │                  │                    │                    │
     │ 1. matricula+pin │                    │                    │
     │─────────────────▶│                    │                    │
     │                  │ 2. Busca profile   │                    │
     │                  │    por matricula   │                    │
     │                  │───────────────────▶│                    │
     │                  │◀──────────────────│                    │
     │                  │ 3. verify_pin()  │                    │
     │                  │    (pgcrypto)    │                    │
     │                  │                    │                    │
     │                  │ 4. Se PIN inválido│                    │
     │                  │    handle_failed_  │                    │
     │                  │    login()         │                    │
     │                  │                    │                    │
     │                  │ 5. auth.admin.     │                    │
     │                  │    generateLink()  │                    │
     │                  │───────────────────────────────────────▶│
     │                  │◀───────────────────────────────────────│
     │                  │    action_link +   │                    │
     │                  │    hashed_token    │                    │
     │                  │                    │                    │
     │                  │ 6. Extrai token_   │                    │
     │                  │    hash do link    │                    │
     │                  │                    │                    │
     │                  │ 7. auth.verifyOtp│                    │
     │                  │    (token_hash)   │                    │
     │                  │───────────────────────────────────────▶│
     │                  │◀───────────────────────────────────────│
     │                  │    access_token +  │                    │
     │                  │    refresh_token   │                    │
     │                  │                    │                    │
     │ 8. session       │                    │                    │
     │◀─────────────────│                    │                    │
```

---

## Implementação detalhada

### Passo 1: Client envia matrícula + PIN

```json
POST /functions/v1/login-operator
{
  "matricula": "0801",
  "pin": "1234",
  "deviceFingerprint": "a1b2c3d4..."
}
```

### Passo 2: Edge Function valida PIN

```ts
// supabase/functions/login-operator/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { matricula, pin, deviceFingerprint } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // 1. Busca profile por matrícula
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, matricula, full_name, role, is_active')
    .eq('matricula', matricula)
    .eq('is_active', true)
    .single()

  if (!profile) {
    return errorResponse('Credenciais inválidas', 401)
  }

  // 2. Valida PIN (função SECURITY DEFINER)
  const { data: pinValid } = await supabase.rpc('verify_pin', {
    p_profile_id: profile.id,
    p_pin_attempt: pin
  })

  if (!pinValid) {
    const { data: lockResult } = await supabase.rpc('handle_failed_login', {
      p_profile_id: profile.id
    })

    if (lockResult?.locked) {
      return errorResponse('Conta bloqueada temporariamente', 423, { 
        retryAfter: lockResult.retryAfter 
      })
    }

    return errorResponse('Credenciais inválidas', 401, { 
      attemptsRemaining: lockResult?.attemptsRemaining 
    })
  }

  // 3. Busca fábrica ativa via função única (mesma regra do hook)
  const { data: factoryId, error: factoryError } = await supabase.rpc(
    'get_active_factory',
    { p_profile_id: profile.id }
  )

  if (factoryError || !factoryId) {
    return errorResponse('Usuário sem fábrica associada', 403)
  }

  // 3a. Busca nome da fábrica (se necessário para o response)
  const { data: factory } = await supabase
    .from('factories')
    .select('id, name')
    .eq('id', factoryId)
    .single()

  // 4. Registra log de acesso
  await supabase.from('access_logs').insert({
    profile_id: profile.id,
    factory_id: factoryId,
    device_fingerprint: deviceFingerprint,
    action: 'login'
  })

  // 5. Gera link de autenticação
  const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email: `${profile.matricula}@tasukete.internal`,
    options: {
      redirectTo: 'https://tasukete.app/auth/callback'
    }
  })

  if (linkError || !linkData) {
    return errorResponse('Erro ao gerar link de autenticação', 500)
  }

  // 6. Extrai token_hash do action_link
  // action_link formato: https://.../auth/v1/verify?token=TOKEN_HASH&type=magiclink
  const actionUrl = new URL(linkData.action_link)
  const tokenHash = actionUrl.searchParams.get('token')

  if (!tokenHash) {
    return errorResponse('Token não encontrado no link', 500)
  }

  // 7. Troca token_hash por sessão
  const { data: sessionData, error: sessionError } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: 'magiclink'
  })

  if (sessionError || !sessionData.session) {
    return errorResponse('Erro ao validar token', 500)
  }

  // 8. Retorna sessão + dados do profile
  return jsonResponse({
    session: {
      access_token: sessionData.session.access_token,
      refresh_token: sessionData.session.refresh_token,
      expires_in: sessionData.session.expires_in,
      expires_at: sessionData.session.expires_at
    },
    profile: {
      id: profile.id,
      matricula: profile.matricula,
      fullName: profile.full_name,
      role: profile.role,
      factory: {
        id: factoryId,
        name: factory?.name
      }
    }
  })
})
```

> **Nota:** `generateLink()` retorna `action_link` e `hashed_token`. O `token_hash` é extraído do `action_link` e trocado por uma sessão via `verifyOtp()`. Isso é o fluxo oficial do Supabase para autenticação programática.

---

## Claims de autorização (Custom Access Token Hook)

O Supabase permite modificar o JWT antes da emissão via **Custom Access Token Hook** — uma função PostgreSQL configurada no Dashboard.

### Configuração no Dashboard

1. Authentication → Hooks → Custom Access Token Hook
2. Habilitar e selecionar a função `custom_access_token_hook`
3. Aplicar em: Access Token (JWT)

### Função PostgreSQL

```sql
-- Função chamada pelo Supabase Auth antes de emitir o JWT
-- Entrada: user_id, claims, authentication_method
-- Saída: claims modificados (deve incluir app_metadata)

-- Proprietário: app_runtime (mesma role de get_active_factory)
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
BEGIN
  v_user_id := (event ->> 'user_id')::UUID;
  v_claims := event -> 'claims';

  -- Busca profile vinculado ao auth user (mesmo UUID)
  SELECT p.id, p.role INTO v_profile_id, v_app_role
  FROM public.profiles AS p
  WHERE p.id = v_user_id;

  -- ERRO: profile não encontrado — não emitir JWT
  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'Profile não encontrado para user_id: %', v_user_id
      USING ERRCODE = 'P0001';
  END IF;

  -- Busca fábrica ativa (mesma regra do login — função qualificada)
  v_factory_id := public.get_active_factory(v_profile_id);

  -- ERRO: sem fábrica — não emitir JWT
  IF v_factory_id IS NULL THEN
    RAISE EXCEPTION 'Usuário sem fábrica associada: %', v_profile_id
      USING ERRCODE = 'P0001';
  END IF;

  -- Adiciona claims em app_metadata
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

GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) FROM authenticated, anon, public;
```

### Decisão B — bloqueio imediato de contexto desativado

Decisão do OWNER (2026-12): quando um perfil ou uma fábrica é desativado, o
acesso aos dados operacionais deve ser bloqueado imediatamente, sem esperar a
expiração natural do JWT.

**Mecanismo:** a função `auth.is_current_context_active()` (STABLE,
SECURITY DEFINER, `search_path = ''`) verifica, a cada consulta sujeita a RLS:

1. o perfil indicado por `app_metadata.profile_id` continua ativo;
2. a fábrica indicada por `app_metadata.factory_id` continua ativa;
3. existe associação válida entre o perfil e a fábrica.

```sql
CREATE OR REPLACE FUNCTION auth.is_current_context_active()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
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
ALTER FUNCTION auth.is_current_context_active() OWNER TO app_runtime;
REVOKE EXECUTE ON FUNCTION auth.is_current_context_active() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION auth.is_current_context_active() TO authenticated;
```

As policies de leitura autenticadas (perfil próprio, perfis da fábrica,
memberships próprias, memberships da fábrica, fábricas visíveis) aplicam
`AND auth.is_current_context_active()`, pelo que um trabalhador desativado
ou removido da fábrica deixa de ler dados no momento da desativação.

**Limitação conhecida:** a decisão B bloqueia o acesso a dados, mas não revoga
JWTs já emitidos nem altera `app_role` no token. Os claims do JWT só mudam na
próxima emissão/renovação (hook). A troca de papel exige validação no servidor.
A função é SECURITY DEFINER com owner `app_runtime` e policies incondicionais
próprias, pelo que não provoca recursão entre policies RLS.

### Estrutura do evento de entrada

```json
{
  "user_id": "uuid-do-auth-user",
  "claims": {
    "sub": "uuid-do-auth-user",
    "role": "authenticated",
    "aud": "authenticated",
    "exp": 1703500800,
    "iat": 1703497200,
    "email": "0801@tasukete.internal",
    "app_metadata": {}
  },
  "authentication_method": "magiclink"
}
```

### JWT resultante

```json
{
  "sub": "uuid-do-auth-user",
  "role": "authenticated",
  "aud": "authenticated",
  "exp": 1703500800,
  "iat": 1703497200,
  "email": "0801@tasukete.internal",
  "app_metadata": {
    "app_role": "OPERARIO",
    "factory_id": "uuid-da-factory",
    "profile_id": "uuid-do-profile"
  }
}
```

### Claims preservados automaticamente

O Supabase Auth preserva automaticamente:
- `sub` (subject = user_id)
- `role` (role PostgreSQL: `authenticated` ou `anon`)
- `aud` (audience)
- `exp`, `iat` (timestamps)
- `email` (se presente)

Nossa função só **adiciona** em `app_metadata`, nunca remove claims obrigatórias.

---

## Renovação, expiração e logout

| Ação | Comportamento |
|---|---|
| **Renovação automática** | Supabase Client renova automaticamente quando `access_token` expira (usa `refresh_token`) |
| **Expiração do refresh_token** | Sessão expira; usuário precisa logar novamente com PIN |
| **Logout** | `supabase.auth.signOut()` — invalida sessão no cliente e no servidor |
| **Revogação** | Admin pode revogar sessões via `auth.admin.signOut(userId)` |
| **Múltiplos dispositivos** | Cada login gera nova sessão; logout em um não afeta outros |

> **Nota:** Não implementamos mecanismo próprio de refresh. O Supabase Client gerencia automaticamente. Ver [User Sessions](https://supabase.com/docs/guides/auth/sessions).

---

## Multi-factory (regra determinística)

A mesma regra de seleção de fábrica é usada no **login** e no **Custom Access Token Hook**.

### Regra (ordem de prioridade)

| Prioridade | Condição | Ação |
|---|---|---|
| 1 | Usuário tem exatamente 1 membership | Usa essa fábrica |
| 2 | Usuário tem membership `is_default = true` | Usa a default |
| 3 | Usuário tem várias, nenhuma default | Usa a mais antiga (`joined_at ASC, factory_id ASC` — desempate determinístico) |
| 4 | Usuário não tem membership | ❌ Bloqueia login/sessão |

### Implementação (função reutilizável)

```sql
-- Função: retorna a fábrica ativa do profile
-- Usada tanto no login quanto no hook
-- Proprietário: app_runtime (role dedicada de runtime, NÃO postgres)
-- app_runtime: privilégios mínimos — USAGE em public + SELECT em factory_memberships
-- Não é superuser, não tem BYPASSRLS, não tem LOGIN
CREATE OR REPLACE FUNCTION public.get_active_factory(p_profile_id UUID)
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_factory_id UUID;
  v_membership_count INT;
BEGIN
  SELECT COUNT(*) INTO v_membership_count
  FROM public.factory_memberships
  WHERE profile_id = p_profile_id;

  IF v_membership_count = 0 THEN
    RETURN NULL;
  END IF;

  IF v_membership_count = 1 THEN
    SELECT factory_id INTO v_factory_id
    FROM public.factory_memberships
    WHERE profile_id = p_profile_id;
    RETURN v_factory_id;
  END IF;

  -- NULLS LAST: memberships sem is_default nunca ganham de is_default = true
  SELECT factory_id INTO v_factory_id
  FROM public.factory_memberships
  WHERE profile_id = p_profile_id
  ORDER BY is_default DESC NULLS LAST, joined_at ASC, factory_id ASC
  LIMIT 1;

  RETURN v_factory_id;
END;
$$;

-- Permissões mínimas (B12)
-- Só o backend (via service_role) e o Supabase Auth podem executar
REVOKE EXECUTE ON FUNCTION get_active_factory(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION get_active_factory(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION get_active_factory(UUID) TO supabase_auth_admin;

### Uso no login (Edge Function)

```ts
// Substitui a query manual por uma única chamada RPC
const { data: factoryId } = await supabase.rpc('get_active_factory', {
  p_profile_id: profile.id
})

if (!factoryId) {
  return errorResponse('Usuário sem fábrica associada', 403)
}
```

### Uso no Custom Access Token Hook

```sql
-- Dentro de custom_access_token_hook:
v_factory_id := public.get_active_factory(v_profile_id);

-- Se NULL, não adiciona factory_id (mas login já teria falhado)
IF v_factory_id IS NOT NULL THEN
  v_claims := jsonb_set(
    v_claims,
    '{app_metadata}',
    COALESCE(v_claims -> 'app_metadata', '{}'::jsonb) || jsonb_build_object(
      'app_role', v_app_role,
      'factory_id', v_factory_id,
      'profile_id', v_profile_id
    )
  );
END IF;
```

### Comportamento por cenário

| Cenário | Login | Hook |
|---|---|---|
| 1 fábrica | Usa ela | Usa ela |
| 2+ fábricas, 1 default | Usa default | Usa default |
| 2+ fábricas, nenhuma default | Usa mais antiga | Usa mais antiga |
| 0 fábricas | ❌ 403 | Não chega a ser chamado |

---

## Hash de PIN (server-side)

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION hash_pin(pin TEXT) 
RETURNS TEXT AS $$
  SELECT crypt(pin, gen_salt('bf', 10));
$$ LANGUAGE sql;

CREATE OR REPLACE FUNCTION verify_pin(p_profile_id UUID, p_pin_attempt TEXT) 
RETURNS BOOLEAN AS $$
DECLARE
  v_stored_hash TEXT;
BEGIN
  SELECT pin_hash INTO v_stored_hash 
  FROM profile_pins 
  WHERE profile_id = p_profile_id;

  IF v_stored_hash IS NULL THEN
    RETURN false;
  END IF;

  RETURN v_stored_hash = crypt(p_pin_attempt, v_stored_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION handle_failed_login(p_profile_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_attempts INT;
BEGIN
  UPDATE profile_pins 
  SET failed_attempts = failed_attempts + 1
  WHERE profile_id = p_profile_id
  RETURNING failed_attempts INTO v_attempts;

  IF v_attempts >= 5 THEN
    UPDATE profile_pins 
    SET locked_until = now() + INTERVAL '15 minutes',
        failed_attempts = 0
    WHERE profile_id = p_profile_id;

    RETURN jsonb_build_object('locked', true, 'retryAfter', 900);
  END IF;

  RETURN jsonb_build_object('locked', false, 'attemptsRemaining', 5 - v_attempts);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## Funções auxiliares RLS

```sql
CREATE OR REPLACE FUNCTION auth.user_factory() 
RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'factory_id')::UUID;
$$;

CREATE OR REPLACE FUNCTION auth.user_role() 
RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'app_role';
$$;

CREATE OR REPLACE FUNCTION auth.user_profile_id() 
RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'profile_id')::UUID;
$$;
```

---

## Checklist de segurança

| Item | Status | Como verificar |
|---|---|---|
| service_role nunca no client | ✅ | `grep -r SERVICE_ROLE apps/` vazio |
| RLS em 100% das tabelas | ⏳ | Query: `SELECT tablename FROM pg_tables WHERE rowsecurity = false` |
| PIN nunca em plaintext | ✅ | bcrypt via pgcrypto |
| PIN em `profile_pins` (tabela separada) | ✅ | Migração 0001 |
| Claims via Custom Access Token Hook | ✅ | Hook configurado no dashboard |
| Fotos em bucket privado | ✅ | `public = false` |
| HTTPS-only | ✅ | Supabase default |
| Rate limiting no login | ⏳ | Edge Function: max 5 req/min por IP |
| Audit log de ações sensíveis | ✅ | Tabela `access_logs` |
| CSP headers | ⏳ | Configurar no Vercel |

---

## WebAuthn (Fase 2 — não implementar no MVP)

> **Decisão do owner (2026-12-24):** WebAuthn será adicionado na Fase 2, depois do PIN, sem o substituir. PIN continua sendo o método primário.

---

## Referências oficiais Supabase

| Tópico | Link |
|---|---|
| Auth Admin API (generateLink) | https://supabase.com/docs/reference/javascript/auth-admin-generatelink |
| verifyOtp | https://supabase.com/docs/reference/javascript/auth-verifyotp |
| User Sessions | https://supabase.com/docs/guides/auth/sessions |
| Custom Access Token Hook | https://supabase.com/docs/guides/auth/custom-access-token-hook |
| User Metadata vs App Metadata | https://supabase.com/docs/guides/auth/managing-user-data |

---

*Próximo documento: `03-MULTI-FACTORY-STRATEGY.md`*


---

## Vínculo auth.users ↔ profiles

Cada `profile` tem um `auth.users` correspondente criado via **API administrativa** (`auth.admin.createUser()`), executado uma única vez por trabalhador durante o provisionamento.

### Provisionamento (script admin, não a cada login)

```ts
// scripts/provision-operator.ts
// Executado UMA VEZ quando um novo operário é cadastrado
// Requer: service_role key (server-side only)

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // server-side only!
)

async function provisionOperator(profileId: string, matricula: string) {
  // 1. Cria auth.users com mesmo UUID do profile
  const { data: authUser, error } = await supabase.auth.admin.createUser({
    id: profileId,  // mesmo UUID do profiles.id
    email: `${matricula}@tasukete.internal`,
    password: crypto.randomUUID(),  // senha aleatória — nunca usada
    email_confirm: true,
    user_metadata: {
      matricula: matricula
    }
  })

  if (error) {
    throw new Error(`Erro ao provisionar: ${error.message}`)
  }

  console.log(`Operário provisionado: ${authUser.user.id}`)
  return authUser.user
}

// Uso: provisionOperator('uuid-do-profile', '0801')
```

### Por que não INSERT direto em auth.users?

| Método | Problema |
|---|---|
| `INSERT INTO auth.users` | Viola integridade do Supabase Auth (campos internos, triggers, criptografia) |
| `auth.admin.createUser()` | ✅ API oficial, gerencia todos os campos internos corretamente |

### Garantia de identidade

| Validação | Como |
|---|---|
| Usuário Auth = Profile | Mesmo UUID em ambas as tabelas (`profiles.id = auth.users.id`) |
| Claims pertencem à identidade correta | Hook busca por `user_id` do evento |
| Nenhuma sessão para usuário diferente | Hook só retorna dados do `profile` com `id = user_id` |
| PIN não pode ser usado em outro perfil | `verify_pin` valida `profile_id` específico |

---

### Garantia de identidade

| Validação | Como |
|---|---|
| Usuário Auth = Profile | Mesmo UUID em ambas as tabelas |
| Claims pertencem à identidade correta | Custom Access Token Hook busca por `user.id` |
| Nenhuma sessão para usuário diferente | Hook só retorna dados do `profile` com `id = user.id` |
| PIN não pode ser usado em outro perfil | `verify_pin` valida `profile_id` específico |

---

## Testes que devem validar o fluxo

| ID | Teste | Como validar |
|---|---|---|
| AUTH-01 | Login com PIN válido retorna sessão | `verifyOtp` retorna `access_token` |
| AUTH-02 | Login com PIN inválido incrementa tentativas | `failed_attempts` aumenta |
| AUTH-03 | 5 tentativas falhas bloqueiam por 15min | `locked_until` no futuro |
| AUTH-04 | Sessão renova automaticamente | Client renova sem intervenção |
| AUTH-05 | Logout invalida sessão | `signOut` remove do servidor |
| AUTH-06 | Claims no JWT correspondem ao profile | `auth.jwt() -> 'app_metadata' ->> 'profile_id'` = UUID do profile |
| AUTH-07 | PIN de um profile não funciona em outro | `verify_pin` retorna false |
| AUTH-08 | Usuário sem fábrica não loga | Retorna 403 |


---

## Testes de autenticação (multi-factory)

| ID | Cenário | Setup | Resultado esperado |
|---|---|---|---|
| AUTH-09 | Usuário sem fábrica | Profile sem membership | Login retorna 403 |
| AUTH-10 | Usuário com 1 fábrica | 1 membership | Login OK, JWT tem factory_id correto |
| AUTH-11 | Usuário com 2 fábricas, 1 default | memberships: A(default), B | Login usa A, JWT tem factory_id = A |
| AUTH-12 | Usuário com 2 fábricas, nenhuma default | memberships: A(joined 2024), B(joined 2025) | Login usa A (mais antiga), JWT tem factory_id = A |
| AUTH-13 | Hook retorna mesma fábrica do login | Login com factory A | JWT tem factory_id = A (consistente) |
| AUTH-14 | Claims não expõem service_role | Qualquer login | JWT não contém service_role key |
| AUTH-15 | Renovação preserva claims | Sessão renovada | Novo JWT tem mesmos app_metadata |

---

*Documento validado com documentação oficial Supabase (2026-12-24).*


---

## Segurança de `get_active_factory()`

A função é `SECURITY DEFINER` — executa com privilégios do proprietário (`app_runtime`), não do chamador.

### Por que SECURITY DEFINER (e não INVOKER)?

| Contexto | Quem chama | RLS do usuário aplica? |
|---|---|---|
| **Hook** (Custom Access Token) | `supabase_auth_admin` | ❌ Não — o Auth não é um usuário com RLS |
| **Login** (Edge Function) | `service_role` | ❌ Não — service_role bypassa RLS |

**Conclusão:** Em ambos os casos, o chamador já tem privilégios de leitura. `SECURITY INVOKER` funcionaria igual. Usamos `SECURITY DEFINER` com owner `app_runtime` para defesa em profundidade: se um futuro caller com menos privilégios chamar a função, ela ainda funciona.

### app_runtime — role de privilégios mínimos

| Propriedade | Valor | Como verificar |
|---|---|---|
| LOGIN | ❌ Não | `SELECT rolcanlogin FROM pg_roles WHERE rolname = 'app_runtime'` → `false` |
| SUPERUSER | ❌ Não | `SELECT rolsuper FROM pg_roles WHERE rolname = 'app_runtime'` → `false` |
| BYPASSRLS | ❌ Não | `SELECT rolbypassrls FROM pg_roles WHERE rolname = 'app_runtime'` → `false` |
| USAGE em `public` | ✅ Sim | `GRANT USAGE ON SCHEMA public TO app_runtime` |
| SELECT em `factory_memberships` | ✅ Sim | `GRANT SELECT ON public.factory_memberships TO app_runtime` |
| SELECT em `profiles` | ✅ Sim | `GRANT SELECT ON public.profiles TO app_runtime` |

### RLS e app_runtime

`app_runtime` **não** tem BYPASSRLS. Para que `get_active_factory()` funcione com `SECURITY DEFINER` e RLS ativo, a política RLS em `factory_memberships` precisa permitir leitura para `app_runtime`:

```sql
-- Política mínima: app_runtime lê todas as memberships
-- (a função só retorna a fábrica do profile solicitado — não expõe dados de outros)
CREATE POLICY "app_runtime_read_memberships"
  ON public.factory_memberships
  FOR SELECT
  TO app_runtime
  USING (true);

-- Política para o hook: app_runtime lê todos os profiles
-- (o hook só acessa o profile do user_id do evento — não expõe dados de outros)
CREATE POLICY "app_runtime_read_profiles"
  ON public.profiles
  FOR SELECT
  TO app_runtime
  USING (true);
```

> **Nota:** Sem estas políticas, as funções falham silenciosamente com RLS ativo — `SECURITY DEFINER` executa como `app_runtime`, e se o RLS bloquear `app_runtime`, o `SELECT` retorna zero linhas. Cada função precisa da política explícita para cada tabela que consulta.

### Proteções aplicadas (B12-fix)

| Proteção | Implementação |
|---|---|
| `search_path = ''` (vazio) | Impede hijacking de schema — todas as referências são qualificadas |
| Referências qualificadas | `public.factory_memberships` (nunca sem schema) |
| Owner de privilégios mínimos | `app_runtime` — sem LOGIN, sem SUPERUSER, sem BYPASSRLS |
| Políticas RLS dedicadas | `app_runtime_read_memberships` + `app_runtime_read_profiles` — leitura mínima necessária |
| `REVOKE` de roles públicas | `PUBLIC`, `anon`, `authenticated` não executam |
| `GRANT` só pra quem precisa | `service_role` (Edge Functions) e `supabase_auth_admin` (hook) |
| `GRANT USAGE ON SCHEMA` | `supabase_auth_admin` precisa acessar o schema `public` para resolver a função |
| Sem acesso direto via RPC | Client não pode chamar — só backend |

### Quem pode executar

| Contexto | Pode? | Por quê |
|---|---|---|
| Client (anon/authenticated) | ❌ | REVOKE aplicado |
| Edge Function (service_role) | ✅ | GRANT explícito |
| Supabase Auth (hook) | ✅ | GRANT explícito + USAGE ON SCHEMA |
| Usuário malicioso via RPC | ❌ | Sem privilégio |

---

## Testes de segurança da função (SEC-FUNC)

### Verificação de EXECUTE por role

```sql
SELECT
  rolname,
  has_function_privilege(rolname, 'public.get_active_factory(uuid)', 'EXECUTE') AS can_execute
FROM pg_roles
WHERE rolname IN ('anon', 'authenticated', 'service_role', 'supabase_auth_admin');
```

| Role | EXECUTE esperado |
|---|---|
| PUBLIC | ❌ Não |
| anon | ❌ Não |
| authenticated | ❌ Não |
| service_role | ✅ Sim |
| supabase_auth_admin | ✅ Sim |

### Verificação de proprietário e search_path

```sql
SELECT
  proname,
  proowner::regrole AS owner,
  proconfig AS config
FROM pg_proc
WHERE proname = 'get_active_factory';
```

| Campo | Esperado |
|---|---|
| `owner` | `app_runtime` |
| `config` | contém `search_path=` |

### Tabela completa de testes

| ID | Teste | Como verificar | Resultado esperado |
|---|---|---|---|
| SEC-FUNC-01 | `search_path = ''` aplicado | `SELECT proconfig FROM pg_proc WHERE proname = 'get_active_factory'` | Config contém `search_path=` |
| SEC-FUNC-02 | Referências qualificadas | Inspecionar código da função | Todas as tabelas com prefixo `public.` |
| SEC-FUNC-03 | REVOKE de PUBLIC | `has_function_privilege('public', 'public.get_active_factory(uuid)', 'EXECUTE')` | `false` |
| SEC-FUNC-04 | REVOKE de anon | `has_function_privilege('anon', 'public.get_active_factory(uuid)', 'EXECUTE')` | `false` |
| SEC-FUNC-05 | REVOKE de authenticated | `has_function_privilege('authenticated', ...)` | `false` |
| SEC-FUNC-06 | GRANT para service_role | `has_function_privilege('service_role', ...)` | `true` |
| SEC-FUNC-07 | GRANT para supabase_auth_admin | `has_function_privilege('supabase_auth_admin', ...)` | `true` |
| SEC-FUNC-08 | Owner é app_runtime | `SELECT proowner::regrole FROM pg_proc WHERE proname = 'get_active_factory'` | Retorna `app_runtime` |
| SEC-FUNC-09 | app_runtime sem LOGIN | `SELECT rolcanlogin FROM pg_roles WHERE rolname = 'app_runtime'` | `false` |
| SEC-FUNC-10 | app_runtime sem SUPERUSER | `SELECT rolsuper FROM pg_roles WHERE rolname = 'app_runtime'` | `false` |
| SEC-FUNC-11 | app_runtime sem BYPASSRLS | `SELECT rolbypassrls FROM pg_roles WHERE rolname = 'app_runtime'` | `false` |
| SEC-FUNC-12 | Política RLS memberships | `SELECT * FROM pg_policies WHERE tablename = 'factory_memberships' AND roles @> '{app_runtime}'` | Policy `app_runtime_read_memberships` existe |
| SEC-FUNC-16 | Política RLS profiles | `SELECT * FROM pg_policies WHERE tablename = 'profiles' AND roles @> '{app_runtime}'` | Policy `app_runtime_read_profiles` existe |
| SEC-FUNC-17 | SELECT efetivo em profiles | `SELECT has_table_privilege('app_runtime', 'public.profiles', 'SELECT')` | `true` |
| SEC-FUNC-13 | Hook: `search_path = ''` | `SELECT proconfig FROM pg_proc WHERE proname = 'custom_access_token_hook'` | Config contém `search_path=` |
| SEC-FUNC-14 | Hook: REVOKE de PUBLIC | `has_function_privilege('public', 'public.custom_access_token_hook(jsonb)', 'EXECUTE')` | `false` |
| SEC-FUNC-15 | Hook: GRANT só para supabase_auth_admin | `has_function_privilege('supabase_auth_admin', 'public.custom_access_token_hook(jsonb)', 'EXECUTE')` | `true` |

---

## Multi-factory — correção NULLS LAST (B12-fix)

> **Problema identificado:** No PostgreSQL, `ORDER BY coluna DESC` coloca valores `NULL` **primeiro** por padrão. Se `is_default` aceitar `NULL`, uma membership sem valor definido seria selecionada antes da fábrica default.

**Correção aplicada:** `ORDER BY is_default DESC NULLS LAST` — memberships com `is_default = NULL` nunca ganham de `is_default = true`.

**Recomendação adicional:** Definir `is_default` como `NOT NULL DEFAULT false` na tabela `factory_memberships` para eliminar `NULL` na origem:

```sql
-- 1. Primeiro: eliminar NULLs existentes (SET NOT NULL falharia se houvesse NULLs)
UPDATE public.factory_memberships
  SET is_default = false
  WHERE is_default IS NULL;

-- 2. Depois: definir DEFAULT e NOT NULL
ALTER TABLE public.factory_memberships
  ALTER COLUMN is_default SET DEFAULT false,
  ALTER COLUMN is_default SET NOT NULL;
```

---

*Documento validado com documentação oficial Supabase (2026-12-24). Correções B12-fix aplicadas: NULLS LAST, app_runtime + RLS policy, has_function_privilege nos testes.*
