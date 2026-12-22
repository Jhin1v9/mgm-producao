# 03-MULTI-FACTORY-STRATEGY.md — Estratégia Multi-Fábrica

> **Status:** APPROVED (ADR-006)
> **Última atualização:** 2026-12-21

---

## Princípio

O sistema é multi-factory **desde o dia 1**, mesmo rodando com apenas 1 fábrica (MGM-1). Migrar para multi-factory depois exigiria reescrever queries, policies e índices — custo proibitivo.

## Isolamento por factory_id

**Toda tabela** tem `factory_id UUID NOT NULL REFERENCES factories(id)`. Zero exceções.

### Queries sempre filtram por factory

```sql
-- ❌ ERRADO (vaza dados entre factories)
SELECT * FROM production_records WHERE start_time > today();

-- ✅ CERTO
SELECT * FROM production_records 
WHERE factory_id = auth.user_factory() 
  AND start_time > today();
```

### RLS garante isolamento

```sql
-- Policy universal aplicada a TODAS as tabelas
CREATE POLICY factory_isolation ON {tabela}
  FOR ALL TO authenticated
  USING (factory_id = auth.user_factory())
  WITH CHECK (factory_id = auth.user_factory());
```

## Hierarquia de acesso

```
OWNER
  └── Pode acessar TODAS as factories (claim factory_id = null → bypass)

SUPERVISOR
  └── Acessa 1..N factories (tabela user_factories)

OPERARIO / PARCEIRO
  └── Acessa EXATAMENTE 1 factory
```

### Implementação do bypass do OWNER

```sql
CREATE OR REPLACE FUNCTION auth.user_factories() RETURNS SETOF UUID
LANGUAGE sql STABLE AS $$
  -- Se role = OWNER, retorna todas as factories
  -- Senão, retorna só as vinculadas
  SELECT f.id FROM factories f
  WHERE auth.user_role() = 'OWNER'
     OR f.id IN (SELECT factory_id FROM user_factories WHERE user_id = auth.uid())
$$;

-- Policy atualizada
CREATE POLICY factory_isolation ON production_records
  FOR ALL TO authenticated
  USING (factory_id IN (SELECT auth.user_factories()))
  WITH CHECK (factory_id IN (SELECT auth.user_factories()));
```

## Estrutura de dados por factory

| Entidade | Escopo | Notas |
|---|---|---|
| factories | Global | Cadastro de unidades |
| profiles | Global + factory_id default | Usuário existe uma vez, pertence a factories |
| operators | Por factory | Matrícula é única POR FACTORY (0801 pode existir em MGM-1 e MGM-2) |
| cells | Por factory | Código único por factory |
| devices | Por factory | QR único por factory |
| shifts | Por factory | Horários podem diferir |
| production_records | Por factory | Isolamento total |
| downtime_reasons | Por factory | Configurável por unidade |

## Matrícula por factory

**Decisão:** matrícula tem unicidade **composta** (factory_id + matrícula).

```sql
-- Remove constraint global
ALTER TABLE operators DROP CONSTRAINT operators_matricula_key;

-- Adiciona constraint composta
ALTER TABLE operators ADD CONSTRAINT operators_matricula_factory 
  UNIQUE (factory_id, matricula);
```

**Consequência:** o login precisa saber a factory ANTES de validar a matrícula. Solução: o Operator é instalado/configurado por factory (cada factory tem seu próprio PWA com `factory_id` embutido no build ou no primeiro setup).

## Setup de nova factory

```sql
-- 1. Cria factory
INSERT INTO factories (name, code, timezone) 
VALUES ('MGM-2', 'MGM-2', 'Europe/Madrid');

-- 2. Cria turnos padrão
INSERT INTO shifts (factory_id, name, start_time, end_time)
SELECT id, 'Mañana', '06:00', '14:00' FROM factories WHERE code = 'MGM-2'
UNION ALL SELECT id, 'Tarde', '14:00', '22:00' FROM factories WHERE code = 'MGM-2'
UNION ALL SELECT id, 'Noche', '22:00', '06:00' FROM factories WHERE code = 'MGM-2';

-- 3. Cria turno parceiro virtual
INSERT INTO shifts (factory_id, name, start_time, end_time, is_partner_shift)
SELECT id, 'PARCEIRO', '00:00', '23:59', true FROM factories WHERE code = 'MGM-2';

-- 4. Seed de motivos de parada
INSERT INTO downtime_reasons (factory_id, label, code, sort_order)
SELECT id, 'Falla de máquina', 'FALHA', 1 FROM factories WHERE code = 'MGM-2'
-- ... (demais motivos)
```

## Deploy por factory

Cada factory pode ter seu próprio domínio/subdomínio:

| Factory | Operator URL | Admin URL |
|---|---|---|
| MGM-1 | `op.mgm1.tasukete.app` | `admin.mgm1.tasukete.app` |
| MGM-2 | `op.mgm2.tasukete.app` | `admin.mgm2.tasukete.app` |

Ou app único com seletor de factory no primeiro acesso (mais simples, menos seguro).

## Métricas consolidadas (OWNER)

O OWNER pode ver agregados entre factories:

```sql
-- OEE de todas as factories (só OWNER)
SELECT f.name, (calculate_oee(f.id, today(), now())).*
FROM factories f
WHERE auth.user_role() = 'OWNER';
```

*Próximo documento: `04-INDUSTRIAL-DATA-MODEL.md`*
