# 02-AUTHENTICATION-SECURITY.md — Autenticação e Segurança

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Fluxo de autenticação (Operator)

```
┌──────────┐     ┌──────────────┐     ┌─────────────┐
│  Client   │────▶│ Edge Function │────▶│  PostgreSQL  │
│  (PWA)    │     │ login-operator│     │              │
└──────────┘     └──────────────┘     └─────────────┘
     │                  │                    │
     │ 1. matricula+pin │                    │
     │─────────────────▶│                    │
     │                  │ 2. SELECT operator│
     │                  │───────────────────▶│
     │                  │◀─────────────────│
     │                  │ 3. verify_pin()   │
     │                  │    (bcrypt)       │
     │                  │                    │
     │                  │ 4. INSERT access_log│
     │                  │                    │
     │                  │ 5. createUser()   │
     │                  │    (admin API)      │
     │                  │                    │
     │ 6. JWT custom    │                    │
     │◀─────────────────│                    │
     │    {role, factory_id, operator_id}      │
```

## Hash de PIN

```sql
-- Usa pgcrypto (bcrypt)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION hash_pin(pin TEXT) RETURNS TEXT AS $$
  SELECT crypt(pin, gen_salt('bf', 10));  -- work factor 10
$$ LANGUAGE sql;

CREATE OR REPLACE FUNCTION verify_pin(operator_id UUID, pin_attempt TEXT) 
RETURNS BOOLEAN AS $$
DECLARE
  stored_hash TEXT;
BEGIN
  SELECT pin_hash INTO stored_hash FROM operators WHERE id = operator_id;
  RETURN stored_hash = crypt(pin_attempt, stored_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Bloqueio de PIN (BR-AUTH-002)

```sql
CREATE OR REPLACE FUNCTION handle_failed_login(p_operator_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_attempts INT;
BEGIN
  UPDATE operators 
  SET pin_attempts = pin_attempts + 1
  WHERE id = p_operator_id
  RETURNING pin_attempts INTO v_attempts;

  IF v_attempts >= 5 THEN
    UPDATE operators 
    SET pin_locked_until = now() + INTERVAL '15 minutes',
        pin_attempts = 0
    WHERE id = p_operator_id;

    RETURN jsonb_build_object('locked', true, 'retryAfter', 900);
  END IF;

  RETURN jsonb_build_object('locked', false, 'attemptsRemaining', 5 - v_attempts);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## JWT Custom Claims

O token JWT do Supabase carrega claims custom no `user_metadata`:

```json
{
  "sub": "uuid-do-auth-user",
  "role": "OPERARIO",
  "factory_id": "uuid-da-factory",
  "operator_id": "uuid-do-operator",
  "matricula": "0801"
}
```

Esses claims são lidos pelas RLS policies via `auth.jwt()`.

## RLS Policies (exemplos críticos)

```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE production_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE operators ENABLE ROW LEVEL SECURITY;
-- ... (todas as tabelas)

-- Helper: factory do usuário atual
CREATE OR REPLACE FUNCTION auth.user_factory() RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() ->> 'factory_id')::UUID
$$;

CREATE OR REPLACE FUNCTION auth.user_role() RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT auth.jwt() ->> 'role'
$$;

-- Policy: operário só vê seus próprios registros
CREATE POLICY op_own_productions ON production_records
  FOR SELECT TO authenticated
  USING (
    operator_id = (auth.jwt() ->> 'operator_id')::UUID
    AND factory_id = auth.user_factory()
  );

-- Policy: admin vê tudo da factory
CREATE POLICY admin_all_productions ON production_records
  FOR ALL TO authenticated
  USING (
    auth.user_role() IN ('OWNER', 'CHEFE_SOLDADURA', 'SUPERVISOR')
    AND factory_id = auth.user_factory()
  );

-- Policy: operário NUNCA insere direto (só via Edge Function com service role)
CREATE POLICY no_direct_insert ON production_records
  FOR INSERT TO authenticated
  WITH CHECK (false);  -- bloqueado — só Edge Function insere
```

## Segurança do Storage (fotos)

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

**URL assinada:** o client nunca acessa a foto diretamente. A Edge Function gera URL assinada (24h) após validar permissão:

```ts
const { data: signedUrl } = await supabase.storage
  .from('production-photos')
  .createSignedUrl(photoPath, 60 * 60 * 24)  // 24h
```

## Checklist de segurança

| Item | Status | Como verificar |
|---|---|---|
| Service key nunca no client | ✅ | Grep por `SERVICE_ROLE` em apps/* |
| RLS em 100% das tabelas | ⏳ | Query: `SELECT tablename FROM pg_tables WHERE rowsecurity = false` |
| PIN nunca em plaintext | ✅ | bcrypt via pgcrypto |
| Fotos em bucket privado | ✅ | `public = false` |
| HTTPS-only | ✅ | Supabase default |
| Rate limiting no login | ⏳ | Edge Function: max 5 req/min por IP |
| Audit log de ações sensíveis | ✅ | Tabela `access_logs` |
| CSP headers | ⏳ | Configurar no Vercel |

*Próximo documento: `03-MULTI-FACTORY-STRATEGY.md`*
