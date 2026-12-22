# 14-DATABASE-SEED.md — Seed Data Completo

> **Status:** REFERENCE
> **Última atualização:** 2026-12-21

---

## Seed completo (supabase/seed.sql)

```sql
-- ============================================
-- SEED DATA — Desenvolvimento local
-- ============================================

-- 1. FACTORY
INSERT INTO factories (id, name, code, timezone)
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'MGM Sabadell', 'MGM-1', 'Europe/Madrid'),
  ('00000000-0000-0000-0000-000000000002', 'MGM Test', 'MGM-TEST', 'Europe/Madrid')
ON CONFLICT (code) DO NOTHING;

-- 2. SHIFTS (MGM-1)
INSERT INTO shifts (factory_id, name, start_time, end_time)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  unnest(ARRAY['Mañana', 'Tarde', 'Noche']),
  unnest(ARRAY['06:00'::time, '14:00'::time, '22:00'::time]),
  unnest(ARRAY['14:00'::time, '22:00'::time, '06:00'::time])
ON CONFLICT (factory_id, name) DO NOTHING;

-- Turno parceiro virtual
INSERT INTO shifts (factory_id, name, start_time, end_time, is_partner_shift)
VALUES ('00000000-0000-0000-0000-000000000001', 'PARCEIRO', '00:00', '23:59', true)
ON CONFLICT (factory_id, name) DO NOTHING;

-- 3. CELLS (MGM-1)
INSERT INTO cells (factory_id, name, code, ideal_cycle_time)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  unnest(ARRAY['Célula 01', 'Célula 02', 'Célula 03']),
  unnest(ARRAY['CEL-01', 'CEL-02', 'CEL-03']),
  unnest(ARRAY[900, 1200, 900])  -- 15min, 20min, 15min
ON CONFLICT (factory_id, code) DO NOTHING;

-- 4. DOWNTIME REASONS (MGM-1)
INSERT INTO downtime_reasons (factory_id, label, code, sort_order)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  unnest(ARRAY['Falla de máquina', 'Falta de material', 'Limpieza', 'Mantenimiento', 'Otro']),
  unnest(ARRAY['FALHA', 'FALTA_MAT', 'LIMPEZA', 'MANUT', 'OUTRO']),
  unnest(ARRAY[1, 2, 3, 4, 99])
ON CONFLICT (factory_id, code) DO NOTHING;

-- 5. OPERATORS (MGM-1)
-- PIN de teste: 1234 (bcrypt hash)
INSERT INTO operators (factory_id, matricula, pin_hash, profile_id)
VALUES 
  ('00000000-0000-0000-0000-000000000001', '0801', crypt('1234', gen_salt('bf')), NULL),
  ('00000000-0000-0000-0000-000000000001', '0802', crypt('1234', gen_salt('bf')), NULL),
  ('00000000-0000-0000-0000-000000000001', '0803', crypt('1234', gen_salt('bf')), NULL),
  -- Parceiro (matrícula 9xxx)
  ('00000000-0000-0000-0000-000000000001', '9001', crypt('1234', gen_salt('bf')), NULL)
ON CONFLICT (factory_id, matricula) DO NOTHING;

-- 6. DEVICES (MGM-1) — 10 dispositivos pendentes
INSERT INTO devices (factory_id, qr_code, description, status, due_date)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'DISP-' || lpad(i::text, 4, '0'),
  'Dispositivo de prueba #' || i,
  'pendente',
  CURRENT_DATE + (i || ' days')::interval
FROM generate_series(1, 10) AS i
ON CONFLICT (qr_code) DO NOTHING;

-- 7. PROFILES (OWNER/SUPERVISOR)
-- Nota: requer auth.users existente. Em dev local, criar via Supabase Dashboard.
-- INSERT INTO profiles (id, role, full_name, factory_id)
-- VALUES ('uuid-do-auth-user', 'OWNER', 'Abner', '00000000-0000-0000-0000-000000000001');

-- ============================================
-- DADOS DE TESTE (opcional — para demos)
-- ============================================

-- Produção de hoje (3 registros concluídos)
INSERT INTO production_records (
  sync_id, device_id, operator_id, cell_id, shift_id, factory_id,
  start_time, end_time, quantity, is_partner, needs_review
)
SELECT 
  gen_random_uuid(),
  d.id,
  o.id,
  c.id,
  s.id,
  '00000000-0000-0000-0000-000000000001',
  now() - interval '2 hours',
  now() - interval '1 hour',
  5 + (random() * 10)::int,
  false,
  false
FROM devices d
CROSS JOIN operators o
CROSS JOIN cells c
CROSS JOIN shifts s
WHERE d.qr_code = 'DISP-0001'
  AND o.matricula = '0801'
  AND c.code = 'CEL-01'
  AND s.name = 'Mañana'
LIMIT 1;

-- Parada ativa
INSERT INTO downtimes (sync_id, cell_id, operator_id, factory_id, reason_id, start_time)
SELECT 
  gen_random_uuid(),
  c.id,
  o.id,
  '00000000-0000-0000-0000-000000000001',
  r.id,
  now() - interval '45 minutes'
FROM cells c
CROSS JOIN operators o
CROSS JOIN downtime_reasons r
WHERE c.code = 'CEL-02'
  AND o.matricula = '0802'
  AND r.code = 'FALHA'
LIMIT 1;
```

---

## Credenciais de teste

| Papel | Matrícula | PIN | Uso |
|---|---|---|---|
| Operário | 0801 | 1234 | Login normal |
| Operário | 0802 | 1234 | Login normal |
| Parceiro | 9001 | 1234 | Modo parceiro |

---

## Reset do banco local

```bash
# Apaga tudo e re-aplica migrations + seed
supabase db reset

# Verificar se dados foram criados
supabase db execute "SELECT COUNT(*) FROM operators;"
# Deve retornar 4
```
