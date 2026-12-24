# 04-BACKEND-ARCHITECTURE.md — Arquitetura Backend

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Visão

Backend 100% Supabase: PostgreSQL + Auth + Storage + Realtime + Edge Functions (Deno).

**Regra de ouro:** TODA lógica de negócio sensível roda em Edge Function ou trigger Postgres. Client nunca calcula OEE, nunca valida PIN, nunca acessa service key.

---

## Edge Functions

| Function | Método | Input | Output | Descrição |
|---|---|---|---|---|
| `login-operator` | POST | `{matricula, pin, deviceFingerprint}` | `{token, operator, factory}` | Valida credenciais, gera JWT custom com claims |
| `register-production` | POST | `{deviceId, cellId, photo, quantity, syncId}` | `{record}` | Valida regras BR-PROD, grava, dispara Realtime |
| `sync-batch` | POST | `{operations: [{syncId, type, payload}]}` | `{results: [{syncId, status}]}` | Processa fila offline com idempotência |
| `calculate-oee` | GET | `?factoryId&period=start,end` | `{oee, availability, performance, quality}` | Agrega OEE por período |
| `register-downtime` | POST | `{cellId, reason, startTime}` | `{downtime}` | Registra parada |
| `close-downtime` | POST | `{downtimeId, endTime}` | `{downtime}` | Finaliza parada, calcula duração |

### Estrutura de uma Edge Function

```ts
// supabase/functions/login-operator/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { matricula, pin, deviceFingerprint } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!  // server-side only!
  )

  // 1. Busca operário
  const { data: operator } = await supabase
    .from('operators')
    .select('*, profiles(*)')
    .eq('matricula', matricula)
    .eq('active', true)
    .single()

  if (!operator) return errorResponse('Invalid credentials', 401)

  // 2. Valida PIN (bcrypt via pgcrypto)
  const { data: valid } = await supabase.rpc('verify_pin', {
    operator_id: operator.id,
    pin_attempt: pin
  })

  if (!valid) {
    await supabase.rpc('increment_pin_attempts', { operator_id: operator.id })
    return errorResponse('Invalid credentials', 401)
  }

  // 3. Registra dispositivo de acesso
  await supabase.from('access_logs').insert({
    operator_id: operator.id,
    device_fingerprint: deviceFingerprint,
    factory_id: operator.factory_id
  })

  // 4. Emite sessão Supabase Auth (usuário auth criado na migração, não a cada login)
  // Estratégia: generateLink com app_metadata custom
  const { data: authData, error: authError } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email: `${operator.matricula}@tasukete.internal`,
    options: {
      data: {
        app_role: operator.role,
        factory_id: operator.factory_id,
        profile_id: operator.id
      }
    }
  })

  if (authError) {
    return errorResponse('Erro ao gerar sessão', 500)
  }

  return jsonResponse({ session: authData, operator })
})
```

---

## Schema SQL (resumo — completo em 04-data-security/01-DATABASE-SCHEMA.md)

```sql
-- 1. Factories (multi-factory)
CREATE TABLE factories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  timezone TEXT DEFAULT 'Europe/Madrid',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Profiles (estende auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  role TEXT CHECK (role IN ('OWNER','CHEFE_FABRICA','SUPERVISOR','SOLDADOR','OPERARIO','PARCEIRO')),
  full_name TEXT,
  factory_id UUID REFERENCES factories(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Operators (dados específicos do operário)
CREATE TABLE operators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id),
  matricula TEXT UNIQUE NOT NULL,  -- ex: '0801'
  pin_hash TEXT NOT NULL,          -- bcrypt
  pin_attempts INT DEFAULT 0,
  pin_locked_until TIMESTAMPTZ,
  active BOOLEAN DEFAULT true,
  factory_id UUID REFERENCES factories(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Cells (células de produção)
CREATE TABLE cells (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  name TEXT NOT NULL,              -- 'CÉLULA-03'
  ideal_cycle_time INT DEFAULT 900, -- segundos (15 min)
  active BOOLEAN DEFAULT true
);

-- 5. Devices (dispositivos/peças)
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  qr_code TEXT UNIQUE NOT NULL,    -- 'DISP-042'
  status TEXT CHECK (status IN ('pendente','em_producao','concluido')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Shifts (turnos)
CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  name TEXT NOT NULL,              -- 'Manhã', 'Tarde', 'Noite'
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_partner_shift BOOLEAN DEFAULT false  -- virtual para modo parceiro
);

-- 7. Operator shifts (vínculo operário-turno)
CREATE TABLE operator_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID REFERENCES operators(id),
  shift_id UUID REFERENCES shifts(id),
  work_date DATE NOT NULL,
  UNIQUE(operator_id, work_date)
);

-- 8. Production records
CREATE TABLE production_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID UNIQUE NOT NULL,    -- idempotência offline
  device_id UUID REFERENCES devices(id),
  operator_id UUID REFERENCES operators(id),
  cell_id UUID REFERENCES cells(id),
  shift_id UUID REFERENCES shifts(id),
  factory_id UUID REFERENCES factories(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  quantity INT CHECK (quantity > 0),
  photo_url TEXT,
  is_partner BOOLEAN DEFAULT false,
  needs_review BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Downtimes (paradas)
CREATE TABLE downtimes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID UNIQUE NOT NULL,
  cell_id UUID REFERENCES cells(id),
  operator_id UUID REFERENCES operators(id),
  factory_id UUID REFERENCES factories(id),
  reason TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration INT GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (COALESCE(end_time, now()) - start_time))
  ) STORED,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. Downtime reasons (configurável)
CREATE TABLE downtime_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  label TEXT NOT NULL,             -- 'Falha', 'Falta material'...
  active BOOLEAN DEFAULT true
);

-- 11. Access logs (auditoria)
CREATE TABLE access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operator_id UUID REFERENCES operators(id),
  device_fingerprint TEXT,
  factory_id UUID REFERENCES factories(id),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

## Triggers importantes

```sql
-- Atualizar status do device quando produção inicia/finaliza
CREATE OR REPLACE FUNCTION update_device_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.start_time IS NOT NULL AND NEW.end_time IS NULL THEN
    UPDATE devices SET status = 'em_producao' WHERE id = NEW.device_id;
  ELSIF NEW.end_time IS NOT NULL THEN
    UPDATE devices SET status = 'concluido' WHERE id = NEW.device_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_production_device
AFTER INSERT OR UPDATE ON production_records
FOR EACH ROW EXECUTE FUNCTION update_device_status();

-- Recalcular OEE a cada produção/parada
CREATE OR REPLACE FUNCTION trigger_recalc_oee()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM calculate_oee(NEW.factory_id, CURRENT_DATE);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

*Próximo documento: `05-API-CONTRACTS.md`*
