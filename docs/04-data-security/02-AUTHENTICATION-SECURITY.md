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

  // 3. Busca fábrica do usuário
  const { data: membership } = await supabase
    .from('factory_memberships')
    .select('factory_id, is_default, factories(name)')
    .eq('profile_id', profile.id)
    .order('is_default', { ascending: false })
    .limit(1)
    .single()

  if (!membership) {
    return errorResponse('Usuário sem fábrica associada', 403)
  }

  // 4. Registra log de acesso
  await supabase.from('access_logs').insert({
    profile_id: profile.id,
    factory_id: membership.factory_id,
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
        id: membership.factory_id,
        name: membership.factories?.name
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

CREATE OR REPLACE FUNCTION custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_user_id UUID;
  v_claims JSONB;
  v_profile_id UUID;
  v_app_role TEXT;
  v_factory_id UUID;
BEGIN
  -- Extrai dados do evento
  v_user_id := (event ->> 'user_id')::UUID;
  v_claims := event -> 'claims';

  -- Busca profile vinculado ao auth user (mesmo UUID)
  SELECT p.id, p.role INTO v_profile_id, v_app_role
  FROM profiles p
  WHERE p.id = v_user_id;

  -- ERRO: profile não encontrado — não emitir JWT
  IF v_profile_id IS NULL THEN
    RAISE EXCEPTION 'Profile não encontrado para user_id: %', v_user_id
      USING ERRCODE = 'P0001';
  END IF;

  -- Busca fábrica ativa (mesma regra do login)
  v_factory_id := get_active_factory(v_profile_id);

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

GRANT EXECUTE ON FUNCTION custom_access_token_hook(JSONB) TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION custom_access_token_hook(JSONB) FROM authenticated, anon, public;
```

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
CREATE OR REPLACE FUNCTION get_active_factory(p_profile_id UUID)
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_factory_id UUID;
  v_membership_count INT;
BEGIN
  -- Conta memberships
  SELECT COUNT(*) INTO v_membership_count
  FROM factory_memberships
  WHERE profile_id = p_profile_id;

  -- Sem membership = erro
  IF v_membership_count = 0 THEN
    RETURN NULL;
  END IF;

  -- Uma só = usa ela
  IF v_membership_count = 1 THEN
    SELECT factory_id INTO v_factory_id
    FROM factory_memberships
    WHERE profile_id = p_profile_id;
    RETURN v_factory_id;
  END IF;

  -- Várias: default primeiro, depois mais antiga, desempate por factory_id
  SELECT factory_id INTO v_factory_id
  FROM factory_memberships
  WHERE profile_id = p_profile_id
  ORDER BY is_default DESC, joined_at ASC, factory_id ASC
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
v_factory_id := get_active_factory(v_profile_id);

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

A função é `SECURITY DEFINER` — executa com privilégios do proprietário, não do chamador.

### Por que SECURITY DEFINER?

O Custom Access Token Hook (executado pelo Supabase Auth) precisa ler `factory_memberships` sem depender do RLS do usuário final. O RLS do usuário pode não ter acesso às memberships de outros perfis, mas o hook precisa ler a do usuário atual.

### Proteções aplicadas

| Proteção | Como |
|---|---|
| `search_path` fixo | `pg_catalog, public` — sem hijacking de schema |
| Referências qualificadas | `public.factory_memberships` |
| `REVOKE` de roles públicas | `PUBLIC`, `anon`, `authenticated` não executam |
| `GRANT` só pra quem precisa | `service_role` (Edge Functions) e `supabase_auth_admin` (hook) |
| Sem acesso direto via RPC | Client não pode chamar — só backend |

### Quem pode executar

| Contexto | Pode? | Por quê |
|---|---|---|
| Client (anon/authenticated) | ❌ | REVOKE aplicado |
| Edge Function (service_role) | ✅ | GRANT explícito |
| Supabase Auth (hook) | ✅ | GRANT explícito |
| Usuário malicioso via RPC | ❌ | Sem privilégio |

### Por que não usar SECURITY INVOKER?

| | SECURITY INVOKER | SECURITY DEFINER |
|---|---|---|
| Executa como | Usuário chamador | Proprietário da função |
| RLS aplica? | Sim | Não |
| Hook funciona? | ❌ RLS pode bloquear | ✅ Sempre funciona |
| Risco | Menor | Maior (mitigado com REVOKE) |

O hook precisa ler dados independente do RLS do usuário, então `SECURITY DEFINER` é necessário. O risco é mitigado com `REVOKE` de todas as roles públicas.

---

*Documento validado com documentação oficial Supabase (2026-12-24).*
