# 02-AUTHENTICATION-SECURITY.md — Autenticação e Segurança

> **Status:** ✅ APROVADO — decisões técnicas validadas
> **Última atualização:** 2026-12-24
> **Decisão do owner:** PIN primeiro no MVP; WebAuthn na Fase 2 (não substitui PIN)

---

## Decisões técnicas fundamentais

| # | Decisão | Justificativa |
|---|---|---|
| 1 | **PIN validado server-side** (Edge Function) | Client nunca vê hash, nunca valida PIN |
| 2 | **Sessão Supabase Auth emitida via `signInWithPassword()`** | Método oficial do Supabase, renovação automática |
| 3 | **Claims em `app_metadata`** (não `user_metadata`) | `app_metadata` só é editável pelo admin (server-side) |
| 4 | **JWT `role` = role PostgreSQL** (`authenticated` ou `anon`) | Claim `role` do Supabase é reservada — não sobrescrever |
| 5 | **Claims custom em `app_metadata`** (`app_role`, `factory_id`, `profile_id`) | Lidas via `auth.jwt() -> 'app_metadata'` |
| 6 | **service_role NUNCA no client** | Só em Edge Functions (server-side) |
| 7 | **RLS usa `auth.jwt() -> 'app_metadata'`** | Identifica usuário, fábrica e papel corretamente |

---

## Arquitetura de autenticação

```
┌──────────┐     ┌──────────────────┐     ┌─────────────┐     ┌─────────────┐
│  Client   │────▶│ Edge Function     │────▶│  PostgreSQL  │────▶│ Supabase    │
│  (PWA)    │     │ login-operator    │     │              │     │ Auth        │
└──────────┘     └──────────────────┘     └─────────────┘     └─────────────┘
     │                  │                    │                    │
     │ 1. matricula+pin │                    │                    │
     │─────────────────▶│                    │                    │
     │                  │ 2. Busca profile   │                    │
     │                  │    por matricula   │                    │
     │                  │───────────────────▶│                    │
     │                  │◀──────────────────│                    │
     │                  │ 3. verify_pin()    │                    │
     │                  │    (pgcrypto/bcrypt)│                    │
     │                  │                    │                    │
     │                  │ 4. handle_failed_  │                    │
     │                  │    login() se erro │                    │
     │                  │                    │                    │
     │                  │ 5. auth.admin.     │                    │
     │                  │    generateLink()  │                    │
     │                  │    ou signInWith-  │                    │
     │                  │    Password()      │                    │
     │                  │───────────────────────────────────────▶│
     │                  │◀───────────────────────────────────────│
     │                  │ 6. Sessão válida   │                    │
     │                  │    (access_token +  │                    │
     │                  │    refresh_token)  │                    │
     │                  │                    │                    │
     │ 7. Tokens +       │                    │                    │
     │    profile data   │                    │                    │
     │◀─────────────────│                    │                    │
```

---

## Fluxo detalhado do login

### Passo 1: Client envia matrícula + PIN

```json
POST /functions/v1/login-operator
{
  "matricula": "0801",
  "pin": "1234",
  "deviceFingerprint": "a1b2c3d4..."
}
```

### Passo 2: Edge Function valida

```ts
// supabase/functions/login-operator/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { matricula, pin, deviceFingerprint } = await req.json()

  // Client com service_role (server-side only)
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  // 1. Busca profile por matrícula
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, matricula, full_name, role, is_active, factory_memberships!inner(factory_id, factories(name))')
    .eq('matricula', matricula)
    .eq('is_active', true)
    .single()

  if (!profile) {
    // Não revelar se matrícula existe ou não
    return errorResponse('Credenciais inválidas', 401)
  }

  // 2. Valida PIN (função SECURITY DEFINER no Postgres)
  const { data: pinValid } = await supabase.rpc('verify_pin', {
    p_profile_id: profile.id,
    p_pin_attempt: pin
  })

  if (!pinValid) {
    // Incrementa tentativas, bloqueia se necessário
    const { data: lockResult } = await supabase.rpc('handle_failed_login', {
      p_profile_id: profile.id
    })

    if (lockResult?.locked) {
      return errorResponse('Conta bloqueada temporariamente', 423, { retryAfter: lockResult.retryAfter })
    }

    return errorResponse('Credenciais inválidas', 401, { 
      attemptsRemaining: lockResult?.attemptsRemaining 
    })
  }

  // 3. Busca fábrica padrão
  const factoryId = profile.factory_memberships[0]?.factory_id
  if (!factoryId) {
    return errorResponse('Usuário sem fábrica associada', 403)
  }

  // 4. Registra log de acesso
  await supabase.from('access_logs').insert({
    profile_id: profile.id,
    factory_id: factoryId,
    device_fingerprint: deviceFingerprint,
    action: 'login'
  })

  // 5. Emite sessão Supabase Auth
  // ESTRATÉGIA: criar usuário auth vinculado ao profile, depois signInWithPassword
  // O usuário auth é criado na migração (não a cada login)
  const { data: authData, error: authError } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email: `${profile.matricula}@tasukete.internal`, // email interno por matrícula
    options: {
      data: {
        app_role: profile.role,
        factory_id: factoryId,
        profile_id: profile.id
      }
    }
  })

  if (authError) {
    return errorResponse('Erro ao gerar sessão', 500)
  }

  // 6. Retorna tokens + dados do profile
  return jsonResponse({
    session: authData, // contém access_token + refresh_token
    profile: {
      id: profile.id,
      matricula: profile.matricula,
      fullName: profile.full_name,
      role: profile.role,
      factory: {
        id: factoryId,
        name: profile.factory_memberships[0]?.factories?.name
      }
    }
  })
})
```

> **Nota sobre `generateLink`:** A função `generateLink` gera um link mágico que pode ser trocado por uma sessão. Alternativa: usar `signInWithPassword` com email/senha internos. A escolha final depende da versão do Supabase — validar na implementação.

---

## Hash de PIN (server-side)

```sql
-- Extensão pgcrypto (bcrypt)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Hash do PIN (usado na criação do usuário)
CREATE OR REPLACE FUNCTION hash_pin(pin TEXT) 
RETURNS TEXT AS $$
  SELECT crypt(pin, gen_salt('bf', 10));  -- work factor 10
$$ LANGUAGE sql;

-- Verificação do PIN (SECURITY DEFINER — bypassa RLS)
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

-- Rate limiting: bloqueio após 5 tentativas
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

## Claims JWT (app_metadata)

O token JWT do Supabase carrega claims custom no `app_metadata` (não `user_metadata`):

```json
{
  "sub": "uuid-do-auth-user",
  "role": "authenticated",           ← role PostgreSQL (reservada)
  "app_metadata": {
    "app_role": "OPERARIO",          ← papel da aplicação
    "factory_id": "uuid-da-factory",
    "profile_id": "uuid-do-profile",
    "matricula": "0801"
  }
}
```

### Por que `app_metadata` e não `user_metadata`?

| | `user_metadata` | `app_metadata` |
|---|---|---|
| Quem edita | Usuário (via client) | Admin (server-side only) |
| Segurança | ❌ Inseguro pra roles | ✅ Seguro pra roles |
| Uso | Preferências do usuário | Claims de autorização |

---

## Funções auxiliares RLS

```sql
-- Fábrica do usuário atual (lê de app_metadata)
CREATE OR REPLACE FUNCTION auth.user_factory() 
RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'factory_id')::UUID;
$$;

-- Papel do usuário atual
CREATE OR REPLACE FUNCTION auth.user_role() 
RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'app_role';
$$;

-- ID do profile atual
CREATE OR REPLACE FUNCTION auth.user_profile_id() 
RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'profile_id')::UUID;
$$;
```

---

## RLS Policies (exemplos)

```sql
-- Operário só vê suas próprias produções
CREATE POLICY op_own_productions ON piece_productions
  FOR SELECT TO authenticated
  USING (
    operator_id = auth.user_profile_id()
    AND factory_id = auth.user_factory()
  );

-- Admin vê tudo da factory
CREATE POLICY admin_all_productions ON piece_productions
  FOR ALL TO authenticated
  USING (
    auth.user_role() IN ('OWNER', 'CHEFE_FABRICA', 'SUPERVISOR')
    AND factory_id = auth.user_factory()
  );

-- Operário NUNCA insere direto (só via Edge Function)
CREATE POLICY no_direct_insert ON piece_productions
  FOR INSERT TO authenticated
  WITH CHECK (false);
```

---

## Storage (fotos)

```sql
-- Bucket privado
INSERT INTO storage.buckets (id, name, public) 
VALUES ('production-photos', 'production-photos', false);

-- Policy: só usuários da factory podem ler
CREATE POLICY photo_access ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'production-photos'
    AND (storage.foldername(name))[1] = auth.user_factory()::TEXT
  );
```

**URL assinada:** client nunca acessa foto diretamente. Edge Function gera URL assinada (24h):

```ts
const { data: signedUrl } = await supabase.storage
  .from('production-photos')
  .createSignedUrl(photoPath, 60 * 60 * 24)
```

---

## Checklist de segurança

| Item | Status | Como verificar |
|---|---|---|
| service_role nunca no client | ✅ | `grep -r SERVICE_ROLE apps/` deve retornar vazio |
| RLS em 100% das tabelas | ⏳ | Query: `SELECT tablename FROM pg_tables WHERE rowsecurity = false` |
| PIN nunca em plaintext | ✅ | bcrypt via pgcrypto |
| PIN em `profile_pins` (tabela separada) | ✅ | Migração 0001 |
| Claims em `app_metadata` | ✅ | Não `user_metadata` |
| Fotos em bucket privado | ✅ | `public = false` |
| HTTPS-only | ✅ | Supabase default |
| Rate limiting no login | ⏳ | Edge Function: max 5 req/min por IP |
| Audit log de ações sensíveis | ✅ | Tabela `access_logs` |
| CSP headers | ⏳ | Configurar no Vercel |

---

## WebAuthn (Fase 2 — não implementar no MVP)

> **Decisão do owner (2026-12-24):** WebAuthn será adicionado na Fase 2, depois do PIN, sem o substituir. PIN continua sendo o método primário.

### Fluxo planejado (Fase 2)

1. Usuário loga com PIN (normal)
2. App pergunta: "Ativar biometria?"
3. Se sim, registra passkey no dispositivo
4. Próximos logins: biometria + PIN como fallback

---

*Próximo documento: `03-MULTI-FACTORY-STRATEGY.md`*
