# 07-DATA-MIGRATIONS.md — Migrações de Dados

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Ferramenta: Supabase CLI

Migrations versionadas em `supabase/migrations/` com timestamp no nome:

```
supabase/migrations/
├── 20261201000000_init.sql
├── 20261205000000_add_rls.sql
├── 20261210000000_add_sync_id.sql
├── 20261215000000_multi_factory.sql
└── 20261220000000_add_oee_function.sql
```

## Workflow

```bash
# 1. Criar migration nova
supabase migration new add_downtime_reasons

# 2. Editar o arquivo gerado em supabase/migrations/YYYYMMDDHHMMSS_add_downtime_reasons.sql

# 3. Aplicar localmente
supabase db reset          # reseta e aplica tudo do zero
# ou
supabase migration up      # aplica só as pendentes

# 4. Aplicar em produção
supabase db push           # push migrations pro projeto remoto

# 5. Gerar tipos TypeScript atualizados
supabase gen types typescript --local > packages/database/src/types.ts
```

## Regras de ouro

1. **NUNCA editar migration já aplicada** — criar nova migration que corrige
2. **Toda migration é reversível** (ou documentar por que não é)
3. **Seed data separado** de migrations (seed.sql só para dados iniciais)
4. **Testar com db reset** antes de push

## Migration de exemplo (adição de coluna)

```sql
-- 20261221000000_add_photo_quality.sql
-- Adiciona controle de qualidade da foto

BEGIN;

-- 1. Nova coluna
ALTER TABLE production_records 
ADD COLUMN photo_quality TEXT CHECK (photo_quality IN ('good', 'blurry', 'dark'));

-- 2. Default para registros existentes
UPDATE production_records SET photo_quality = 'good' WHERE photo_path IS NOT NULL;

-- 3. Comentário
COMMENT ON COLUMN production_records.photo_quality IS 'Qualidade da foto avaliada pelo operário ou IA (fase 2)';

COMMIT;
```

## Rollback (quando necessário)

```sql
-- 20261221000001_rollback_photo_quality.sql
BEGIN;
ALTER TABLE production_records DROP COLUMN photo_quality;
COMMIT;
```

## Migração de dados em massa (ETL)

Para migrações que transformam dados existentes (ex: split de tabela):

```sql
-- 20261222000000_split_operator_name.sql
-- Divide full_name em first_name + last_name

BEGIN;

-- 1. Adiciona novas colunas
ALTER TABLE profiles ADD COLUMN first_name TEXT;
ALTER TABLE profiles ADD COLUMN last_name TEXT;

-- 2. Migra dados (com tratamento de erro)
UPDATE profiles 
SET 
  first_name = split_part(full_name, ' ', 1),
  last_name = CASE 
    WHEN position(' ' IN full_name) > 0 
    THEN substring(full_name from position(' ' IN full_name) + 1)
    ELSE NULL
  END;

-- 3. Validação: ninguém ficou sem first_name
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM profiles WHERE first_name IS NULL) THEN
    RAISE EXCEPTION 'Migração falhou: registros sem first_name';
  END IF;
END $$;

-- 4. Marca coluna antiga como deprecated (não remove ainda)
COMMENT ON COLUMN profiles.full_name IS 'DEPRECATED — usar first_name + last_name';

COMMIT;
```

## Seed data

```sql
-- supabase/seed.sql
-- Dados iniciais para desenvolvimento

-- Factory de teste
INSERT INTO factories (id, name, code, timezone)
VALUES ('00000000-0000-0000-0000-000000000001', 'MGM Test', 'MGM-TEST', 'Europe/Madrid')
ON CONFLICT (code) DO NOTHING;

-- Turnos padrão
INSERT INTO shifts (factory_id, name, start_time, end_time)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  unnest(ARRAY['Mañana', 'Tarde', 'Noche']),
  unnest(ARRAY['06:00'::time, '14:00'::time, '22:00'::time]),
  unnest(ARRAY['14:00'::time, '22:00'::time, '06:00'::time])
ON CONFLICT DO NOTHING;

-- Operário de teste (matrícula 0801, PIN 1234)
INSERT INTO operators (factory_id, matricula, pin_hash, profile_id)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '0801',
  crypt('1234', gen_salt('bf')),
  NULL
)
ON CONFLICT (factory_id, matricula) DO NOTHING;
```

## Backup e restore

```bash
# Backup completo (pg_dump via Supabase CLI)
supabase db dump --file backup_$(date +%Y%m%d).sql

# Restore
supabase db reset
psql $SUPABASE_DB_URL -f backup_20261221.sql
```

## Checklist de migration

- [ ] Migration testada com `db reset` do zero
- [ ] Rollback testado (ou justificativa documentada)
- [ ] Tipos TypeScript regenerados
- [ ] Seed atualizado se necessário
- [ ] Documentação atualizada (este arquivo + schema)
- [ ] Reviewed por pelo menos 1 dev (ou Coordinator do swarm)

*Próximo documento: `05-operations/01-DEPLOYMENT-DEVOPS.md`*
