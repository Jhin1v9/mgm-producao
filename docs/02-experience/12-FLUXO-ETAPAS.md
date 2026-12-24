# 12-FLUXO-ETAPAS.md — Gestão de Produção e Fluxo Entre Etapas

> **Status:** ✅ APROVADO — 37 decisões congeladas, pronto pra implementação
> **Última atualização:** 2026-12-23
> **Brainstorm owner:** 2026-12-23

---

## Visão de arquitetura

O TASUKETE ROBOTS acompanha a produção entre etapas sem obrigar sequência rígida. Cada peça tem **contador próprio**, mas todas estão **relacionadas** na estrutura do produto final.

```
CONTENEDOR (produto final)
  ├── LATERAL COM FURO (subconjunto — contador próprio)
  │     └── Componentes: ferro lateral, ferro superior, pezinho...
  ├── LATERAL SEM FURO (subconjunto — contador próprio)
  │     └── Componentes: ferro lateral, ferro superior, pezinho, ferro c/ furo...
  └── MONTAGEM (utiliza as duas laterais + componentes estruturais)
        └── Componentes: lateral esquerda pronta, lateral direita pronta, ferros de união...
```

**Princípio fundamental:** nenhuma peça precisa ser fabricada dentro de uma "sessão do produto final". O operador abre a peça que quer fabricar e produz.

---

## Quatro conceitos (distinção clara)

| Conceito | O que é | Contador? | Exemplo |
|---|---|---|---|
| **Produto** | Definição do produto final e sua composição | Não (é o conceito) | Contenedor de basura |
| **Peça fabricável** | Unidade efetivamente produzida, com contador próprio | Sim | Lateral com furo, Lateral sem furo, Contenedor |
| **Etapa de fabricação** | Operação configurável com nome, descrição e foto | Não | Corte, Dobra, Solda, Montagem |
| **Relacionamento** | Quais peças fabricáveis compõem um produto | — | 1 Contenedor = 1 Lat. c/ furo + 1 Lat. s/ furo |

**Produto ≠ Peça fabricável.** O produto é a **definição** (o que é e do que é composto). A peça fabricável é o **registro de produção** (quantas foram feitas). O contenedor pode ter contador porque também é uma peça fabricável, mesmo sendo o produto final.

**Etapa ≠ Peça fabricável.** Uma etapa é uma operação (corte, solda, montagem). Uma peça fabricável é o resultado com contador. A mesma peça pode passar por várias etapas.

**Uma peça pode existir sozinha E fazer parte de um ou vários produtos.**

---

## Contadores independentes

| Peça | Contador | Quem incrementa |
|---|---|---|
| Contenedor | Próprio | Operador que monta o contenedor |
| Lateral com furo | Próprio | Operador que fabrica a lateral |
| Lateral sem furo | Próprio | Operador que fabrica a lateral |

Quando o operador fabrica uma lateral com furo e registra → contador da lateral incrementa.
Quando outro operador fabrica um contenedor → contador do contenedor incrementa.
**Independente. Sem bloqueio.**

---

## Composição do produto (quantidade por subconjunto)

| Produto | Subconjunto | Quantidade |
|---|---|---|
| Contenedor | Lateral com furo | 1 |
| Contenedor | Lateral sem furo | 1 |
| Contenedor | Ferro de união | 4 |

> Isso NÃO é controle de estoque. É **estrutura de composição** — quantas peças entram num produto. Serve pra relatório: "produzimos 50 laterais mas só 20 contenedores — laterais sobrando".

**O operador continua livre:**
- Dia 1: fabrica 20 laterais com furo, 0 contenedores
- Dia 2: fabrica 15 contenedores usando as laterais do dia anterior
- O sistema só **relaciona**, não **obriga**

---

## Fluxo de fabricação

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  LATERAL COM FURO          LATERAL SEM FURO                 │
│  ┌──────────────┐          ┌──────────────┐                │
│  │ Contador: 47 │          │ Contador: 52 │                │
│  │ Fabricando   │          │ Fabricando   │                │
│  │ agora: 3     │          │ agora: 1     │                │
│  └──────────────┘          └──────────────┘                │
│         │                       │                           │
│         └───────────┬───────────┘                           │
│                     ↓                                       │
│           ┌──────────────────┐                              │
│           │   CONTENEDOR    │                              │
│           │   Contador: 20  │                              │
│           │   Fabricando: 2 │                              │
│           └──────────────────┘                              │
│                                                             │
│  RELAÇÃO: 20 contenedores usaram ~20 laterais de cada tipo │
│  (as sobras ficam pra próxima montagem)                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Retrabalho e defeitos — regra corrigida

| Situação | Efeito no contador | Efeito na qualidade |
|---|---|---|
| **Defeito identificado ANTES da conclusão** | NÃO incrementa (não virou produção válida) | Registra ocorrência de qualidade |
| **Defeito identificado DEPOIS de contabilizada** | NÃO apaga o histórico (a produção aconteceu) | Registra ocorrência + atualiza indicador de peças boas |
| **Reparo pelo soldador** | NÃO incrementa (não é nova produção) | Registra reparo + peça volta a ser boa |
| **Peça substituta fabricada do zero** | INCREMENTA (é nova produção válida) | Conta como produção normal |

**Regras:**
- Contador = quantidade de peças **concluídas** (independente de defeito depois)
- Indicador de peças boas = contador - defeitos_pós_conclusão + reparos
- Defeito antes da conclusão não entra no contador
- Reparo não gera contagem dupla
- Substituta gera nova contagem

---

## Etapas aguardando componentes anteriores

O sistema **mostra** mas **não bloqueia**:

| Situação | O que o app mostra |
|---|---|
| 30 laterais prontas, 0 contenedores | "30 laterais aguardando montagem" |
| 0 laterais prontas, alguém quer montar | Aviso: "sem laterais em estoque de produção" — mas permite montar se trouxer de fora |
| Lateral com furo em falta | Alerta no módulo de Falta de Material |

> O app **informa** a situação, mas **não impede** a operação. Se a fábrica decide montar contenedor com laterais de ontem, o app deixa.

---

## Telas

### Dashboard de fluxo (Supervisor)

```
┌─────────────────────────────────────────────────────────┐
│  📊 FLUXO DE PRODUÇÃO — CONTENEDOR                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Lateral │  │  Lateral │  │Contenedor│             │
│  │ com furo │→ │ sem furo │→ │ montado  │             │
│  │          │  │          │  │          │             │
│  │   47     │  │   52     │  │   20     │             │
│  │ produzida│  │ produzida│  │ montado  │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                         │
│  Saldo: ~27 laterais c/ furo sobrando                  │
│         ~32 laterais s/ furo sobrando                  │
│                                                         │
│  [VER DETALHES] [VER HISTÓRICO]                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Seleção de peça (Operador)

```
┌─────────────────────────┐
│  🏭 O QUE VAI FABRICAR? │
├─────────────────────────┤
│                         │
│  ┌───────────────────┐  │
│  │ 📷 Lateral        │  │
│  │    com furo       │  │
│  │    Hoje: 12       │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Lateral        │  │
│  │    sem furo       │  │
│  │    Hoje: 8        │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Contenedor     │  │
│  │    completo       │  │
│  │    Hoje: 3        │  │
│  └───────────────────┘  │
│                         │
│  [➕ OUTRA PEÇA]        │
│                         │
└─────────────────────────┘
```

---

## Schema do banco (adição)

```sql
-- ═══════════════════════════════════════════════════════════
-- ORDEM DE CRIAÇÃO (respeitar dependências):
-- 1. fabricable_pieces
-- 2. product_composition
-- 3. piece_productions
-- 4. piece_counters
-- 5. Views (piece_production_daily/weekly/monthly)
-- 6. product_component_usage
-- ═══════════════════════════════════════════════════════════

-- ═══════════════════════════════════════════════════════════
-- 1. PEÇAS FABRICÁVEIS
-- ═══════════════════════════════════════════════════════════
CREATE TABLE fabricable_pieces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,
  description TEXT,
  photo_url TEXT NOT NULL,
  piece_type VARCHAR(20) NOT NULL
    CHECK (piece_type IN ('subconjunto','produto_final','componente_basico')),
  -- 'subconjunto' = peça intermediária fabricável (lateral, base)
  -- 'produto_final' = topo da cadeia (contenedor)
  -- 'componente_basico' = material básico (ferro, pezinho) — do módulo Falta de Material

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name),
  UNIQUE(factory_id, id)  -- necessário pra FK composta em product_composition
);

-- ═══════════════════════════════════════════════════════════
-- 2. COMPOSIÇÃO: PRODUTO ← SUBCONJUNTO (N:N com quantidade)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE product_composition (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Chave estrangeira composta: garante que factory_id corresponde aos IDs
  product_id UUID NOT NULL,
  component_piece_id UUID NOT NULL,

  FOREIGN KEY (factory_id, product_id)
    REFERENCES fabricable_pieces(factory_id, id),
  FOREIGN KEY (factory_id, component_piece_id)
    REFERENCES fabricable_pieces(factory_id, id),

  quantity_needed INTEGER NOT NULL DEFAULT 1
    CHECK (quantity_needed > 0),

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(product_id, component_piece_id),
  CHECK (product_id != component_piece_id)
);

-- ═══════════════════════════════════════════════════════════
-- 3. REGISTRO DE PRODUÇÃO (fonte de verdade)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE piece_productions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Idempotência offline: gerado no dispositivo, preservado na fila
  sync_id UUID NOT NULL UNIQUE,

  -- FK composta: garante que peça pertence à mesma fábrica
  piece_id UUID NOT NULL,
  operator_id UUID NOT NULL REFERENCES profiles(id),
  robot_id UUID REFERENCES robots(id),   -- NULL = produção manual
  table_id UUID REFERENCES cells(id),

  produced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quantity INTEGER NOT NULL DEFAULT 1
    CHECK (quantity > 0),

  -- Qualidade da unidade produzida (decisão owner 2026-12-24)
  -- Se classificação individual: quantity = 1 por registro
  quality VARCHAR(20) CHECK (quality IN ('boa','retrabalho','ruim','em_duvida')),

  -- Geolocalização no momento do registro (decisão owner 2026-12-24)
  -- Verificação rápida: empresa vs localização atual do trabalhador
  latitude DECIMAL(10, 7),
  longitude DECIMAL(10, 7),
  accuracy_meters DECIMAL(8, 2),
  geofence_result VARCHAR(20),  -- 'inside', 'outside', 'insufficient_accuracy'

  notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- UNIQUE implícito no PRIMARY KEY, mas explícito pra FK composta
  UNIQUE(factory_id, id),

  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);

-- ═══════════════════════════════════════════════════════════
-- 4. CONTADOR DE PRODUÇÃO (cache — fonte de verdade é piece_productions)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE piece_counters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL REFERENCES fabricable_pieces(id),

  total_produced INTEGER NOT NULL DEFAULT 0,

  last_produced_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id)
);

-- ═══════════════════════════════════════════════════════════
-- 5. VIEWS DE PERÍODO (calculadas do histórico, fuso da fábrica)
-- ═══════════════════════════════════════════════════════════
CREATE VIEW piece_production_daily AS
SELECT
  factory_id,
  piece_id,
  DATE(produced_at AT TIME ZONE 'Europe/Madrid') as production_date,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE(produced_at AT TIME ZONE 'Europe/Madrid');

CREATE VIEW piece_production_weekly AS
SELECT
  factory_id,
  piece_id,
  DATE_TRUNC('week', produced_at AT TIME ZONE 'Europe/Madrid') as production_week,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE_TRUNC('week', produced_at AT TIME ZONE 'Europe/Madrid');

CREATE VIEW piece_production_monthly AS
SELECT
  factory_id,
  piece_id,
  DATE_TRUNC('month', produced_at AT TIME ZONE 'Europe/Madrid') as production_month,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE_TRUNC('month', produced_at AT TIME ZONE 'Europe/Madrid');

-- ═══════════════════════════════════════════════════════════
-- 6. USO DE COMPONENTES (origem interna/externa na montagem)
-- Separa consumo de componente do registro de fabricação
-- ═══════════════════════════════════════════════════════════
CREATE TABLE product_component_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- FKs compostas: garantem que tudo pertence à mesma fábrica
  product_id UUID NOT NULL,
  production_id UUID NOT NULL,
  component_piece_id UUID NOT NULL,

  FOREIGN KEY (factory_id, product_id)
    REFERENCES fabricable_pieces(factory_id, id),
  FOREIGN KEY (factory_id, production_id)
    REFERENCES piece_productions(factory_id, id),
  FOREIGN KEY (factory_id, component_piece_id)
    REFERENCES fabricable_pieces(factory_id, id),

  quantity_used INTEGER NOT NULL DEFAULT 1
    CHECK (quantity_used > 0),

  -- Origem: de onde veio o componente
  origin VARCHAR(20) NOT NULL CHECK (origin IN ('internal','external')),
  -- 'internal' = produzido pela fábrica (desconta do saldo)
  -- 'external' = trazido de fora (não desconta do saldo)

  -- Quem registrou o uso
  operator_id UUID NOT NULL REFERENCES profiles(id),
  used_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- RLS
-- ═══════════════════════════════════════════════════════════
ALTER TABLE fabricable_pieces ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_composition ENABLE ROW LEVEL SECURITY;
ALTER TABLE piece_productions ENABLE ROW LEVEL SECURITY;
ALTER TABLE piece_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_component_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "fab_pieces_select" ON fabricable_pieces
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "fab_pieces_insert" ON fabricable_pieces
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "fab_pieces_update" ON fabricable_pieces
  FOR UPDATE USING (factory_id = get_user_factory());

CREATE POLICY "composition_select" ON product_composition
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "composition_insert" ON product_composition
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "composition_update" ON product_composition
  FOR UPDATE USING (factory_id = get_user_factory());

CREATE POLICY "productions_insert" ON piece_productions
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );
CREATE POLICY "productions_select" ON piece_productions
  FOR SELECT USING (factory_id = get_user_factory());

CREATE POLICY "counters_select" ON piece_counters
  FOR SELECT USING (factory_id = get_user_factory());

-- Contadores atualizados só via trigger (sistema)
CREATE POLICY "counters_no_direct_insert" ON piece_counters
  FOR INSERT WITH CHECK (false);

CREATE POLICY "counters_no_direct_update" ON piece_counters
  FOR UPDATE USING (false);

CREATE POLICY "component_usage_insert" ON product_component_usage
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );
CREATE POLICY "component_usage_select" ON product_component_usage
  FOR SELECT USING (factory_id = get_user_factory());

-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Validar composição (mesma fábrica + tipos corretos)
-- ═══════════════════════════════════════════════════════════
-- SECURITY INVOKER (padrão): executa com privilégios do usuário
-- RLS garante que só vê peças da própria fábrica
-- FKs compostas garantem integridade de fábrica no banco
CREATE OR REPLACE FUNCTION validate_composition()
RETURNS TRIGGER
SET search_path = pg_catalog, public
AS $$
DECLARE
  product_factory UUID;
  component_factory UUID;
  product_type VARCHAR(20);
  component_type VARCHAR(20);
BEGIN
  -- Mesma fábrica (RLS do usuário já filtra pela fábrica correta)
  SELECT factory_id, piece_type INTO product_factory, product_type
  FROM public.fabricable_pieces WHERE id = NEW.product_id;

  SELECT factory_id, piece_type INTO component_factory, component_type
  FROM public.fabricable_pieces WHERE id = NEW.component_piece_id;

  -- IS DISTINCT FROM: trata NULL corretamente
  IF product_factory IS DISTINCT FROM NEW.factory_id
     OR component_factory IS DISTINCT FROM NEW.factory_id THEN
    RAISE EXCEPTION 'Produto e componente devem pertencer à mesma fábrica';
  END IF;

  -- Tipos válidos (composição em N níveis)
  -- Quem PODE receber componentes: produto_final, subconjunto
  -- Quem NÃO PODE: componente_basico (material básico não tem composição)
  IF product_type = 'componente_basico' THEN
    RAISE EXCEPTION 'Componente básico não pode receber componentes (não tem composição própria)';
  END IF;

  -- Não permitir: produto_final dentro de produto_final
  IF product_type = 'produto_final' AND component_type = 'produto_final' THEN
    RAISE EXCEPTION 'Produto final não pode conter outro produto final';
  END IF;

  -- Componente deve ser subconjunto ou componente básico
  IF component_type NOT IN ('subconjunto', 'componente_basico') THEN
    RAISE EXCEPTION 'Componente deve ser subconjunto ou componente básico';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Prevenir ciclos na composição (CTE recursiva)
-- Impede: A → B → A (circular)
-- ═══════════════════════════════════════════════════════════
-- SECURITY INVOKER: executa com privilégios do usuário
-- RLS garante que só vê composição da própria fábrica
-- pg_advisory_xact_lock serializa alterações por fábrica
CREATE OR REPLACE FUNCTION prevent_composition_cycles()
RETURNS TRIGGER
SET search_path = pg_catalog, public
AS $$
DECLARE
  cycle_found BOOLEAN;
BEGIN
  -- Serializar alterações de composição por fábrica
  -- Evita race condition: duas transações simultâneas não podem
  -- validar a estrutura ao mesmo tempo (ex: A→B e B→A concorrentes)
  PERFORM pg_advisory_xact_lock(hashtext(NEW.factory_id::text));

  -- Verificar se NEW.component_piece_id já é ancestral de NEW.product_id
  -- (se sim, adicionar criaria ciclo)
  WITH RECURSIVE ancestry AS (
    -- Base: todos os componentes diretos do product_id
    SELECT component_piece_id, 1 as depth
    FROM public.product_composition
    WHERE product_id = NEW.component_piece_id

    UNION ALL

    -- Recursivo: subir a árvore
    SELECT pc.component_piece_id, a.depth + 1
    FROM public.product_composition pc
    JOIN ancestry a ON pc.product_id = a.component_piece_id
    WHERE a.depth < 100  -- limite de segurança
  )
  SELECT EXISTS(
    SELECT 1 FROM ancestry WHERE component_piece_id = NEW.product_id
  ) INTO cycle_found;

  IF cycle_found THEN
    RAISE EXCEPTION 'Ciclo detectado: % já é componente de % (direta ou indiretamente)',
      NEW.product_id, NEW.component_piece_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER composition_no_cycles
  BEFORE INSERT OR UPDATE ON product_composition
  FOR EACH ROW EXECUTE FUNCTION prevent_composition_cycles();


CREATE TRIGGER composition_validate
  BEFORE INSERT OR UPDATE ON product_composition
  FOR EACH ROW EXECUTE FUNCTION validate_composition();

-- Índices
CREATE INDEX idx_composition_product ON product_composition(product_id);
CREATE INDEX idx_composition_component ON product_composition(component_piece_id);
-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Atualizar contador transacionalmente
-- Usa ON CONFLICT pra evitar dupla contagem em operações simultâneas
-- ═══════════════════════════════════════════════════════════
-- SECURITY DEFINER: executa com privilégios do proprietário (sistema)
-- Necessário porque RLS bloqueia INSERT/UPDATE direto em piece_counters
-- search_path fixo evita hijacking de schema
CREATE OR REPLACE FUNCTION update_piece_counter()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  INSERT INTO public.piece_counters (factory_id, piece_id, total_produced, last_produced_at, updated_at)
  VALUES (NEW.factory_id, NEW.piece_id, NEW.quantity, NEW.produced_at, now())
  ON CONFLICT (factory_id, piece_id)
  DO UPDATE SET
    total_produced = piece_counters.total_produced + NEW.quantity,
    last_produced_at = NEW.produced_at,
    updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ═══════════════════════════════════════════════════════════
-- CONFIGURAÇÃO OBRIGATÓRIA DO system_user (executar na migração)
-- ═══════════════════════════════════════════════════════════
-- 1. Criar role protegida (não pode ser assumida por usuários comuns)
CREATE ROLE system_user WITH NOLOGIN NOINHERIT;

-- 2. Tornar proprietário da tabela (bypassa RLS automaticamente)
ALTER TABLE piece_counters OWNER TO system_user;

-- 3. Garantir privilégios SQL
GRANT INSERT, UPDATE ON piece_counters TO system_user;

-- 4. Garantir privilégio CREATE no schema (necessário pra receber funções)
GRANT CREATE ON SCHEMA public TO system_user;

-- 5. Definir proprietário SÓ da função que precisa de privilégio elevado
-- As funções de validação usam SECURITY INVOKER (privilégio mínimo)
ALTER FUNCTION update_piece_counter() OWNER TO system_user;
-- validate_composition, validate_component_usage, prevent_composition_cycles
-- executam como SECURITY INVOKER (usuário comum) — sem OWNER especial

-- 6. Revogar CREATE após transferência (segurança: role não cria mais nada)
REVOKE CREATE ON SCHEMA public FROM system_user;

-- 5. search_path restritivo: pg_catalog primeiro, depois public
-- Referências qualificadas: public.piece_counters, public.piece_productions
-- Isso evita hijacking de schema via search_path

CREATE TRIGGER production_counter_update
  AFTER INSERT ON piece_productions
  FOR EACH ROW EXECUTE FUNCTION update_piece_counter();

CREATE INDEX idx_productions_piece ON piece_productions(piece_id, produced_at DESC);
CREATE INDEX idx_productions_operator ON piece_productions(operator_id, produced_at DESC);
-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Validar uso de componentes
-- - Produção deve corresponder ao produto informado
-- - Produto, produção e componente da mesma fábrica
-- ═══════════════════════════════════════════════════════════
-- SECURITY INVOKER: executa com privilégios do usuário
-- RLS garante que só vê produções/componentes da própria fábrica
CREATE OR REPLACE FUNCTION validate_component_usage()
RETURNS TRIGGER
SET search_path = pg_catalog, public
AS $$
DECLARE
  production_piece_id UUID;
  production_factory UUID;
  component_factory UUID;
BEGIN
  -- Buscar dados da produção
  SELECT piece_id, factory_id INTO production_piece_id, production_factory
  FROM public.piece_productions WHERE id = NEW.production_id;

  -- Buscar fábrica do componente
  SELECT factory_id INTO component_factory
  FROM public.fabricable_pieces WHERE id = NEW.component_piece_id;

  -- Produção deve ser do produto informado
  IF production_piece_id != NEW.product_id THEN
    RAISE EXCEPTION 'Registro de produção não corresponde ao produto informado';
  END IF;

  -- Produção e uso na mesma fábrica
  IF production_factory != NEW.factory_id THEN
    RAISE EXCEPTION 'Produção e uso de componente devem ser da mesma fábrica';
  END IF;

  -- Componente também deve ser da mesma fábrica
  IF component_factory != NEW.factory_id THEN
    RAISE EXCEPTION 'Componente deve pertencer à mesma fábrica do produto';
  END IF;

  -- Componente deve estar na composição do produto
  IF NOT EXISTS (
    SELECT 1 FROM public.product_composition
    WHERE product_id = NEW.product_id
      AND component_piece_id = NEW.component_piece_id
  ) THEN
    RAISE EXCEPTION 'Componente % não faz parte da composição do produto %',
      NEW.component_piece_id, NEW.product_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER component_usage_validate
  BEFORE INSERT OR UPDATE ON product_component_usage
  FOR EACH ROW EXECUTE FUNCTION validate_component_usage();

CREATE INDEX idx_component_usage_product ON product_component_usage(product_id, used_at DESC);
CREATE INDEX idx_component_usage_component ON product_component_usage(component_piece_id, used_at DESC);
```

---

## Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| Peças produzidas por dia | `piece_production_daily` (view, fuso da fábrica) | Acompanhar ritmo |
| Peças produzidas por semana | `piece_production_weekly` (view) | Tendência semanal |
| Peças produzidas por mês | `piece_production_monthly` (view) | Relatório mensal |
| Saldo de subconjuntos | produzidas_internas - usadas_internas (de `product_component_usage` onde origin='internal') | Planejar montagem |
| Gargalo de produção | Peça com menor produção relativa à necessidade | Onde focar |
| Tempo médio entre etapas | AVG(produto.produced_at - componente.produced_at) | Lead time |
| Retrabalho rate | Count defeitos / Count produções | Qualidade |
| Peças boas | total_produzidas - defeitos_pós_conclusão + reparos | Qualidade real |

> **Fuso horário:** todas as views usam `AT TIME ZONE 'Europe/Madrid'` pra garantir que a produção do turno da noite não caia no dia errado.

## Decisões do owner

| # | Decisão | Status |
|---|---|---|
| 1 | Três conceitos: Produto / Peça fabricável / Relacionamento | ✅ Confirmado |
| 2 | Contadores independentes por peça | ✅ Confirmado |
| 3 | Peça pode existir sozinha E compor produtos | ✅ Confirmado |
| 4 | Quantidade por subconjunto (1 lat. c/ furo + 1 lat. s/ furo = 1 contenedor) | ✅ Confirmado |
| 5 | Sem sequência rígida — operador escolhe o que fabricar | ✅ Confirmado |
| 6 | App informa saldo mas não bloqueia operação | ✅ Confirmado |
| 7 | Contador só incrementa em peça concluída com sucesso | ✅ Confirmado |
| 8 | Etapa de fabricação ≠ peça fabricável (operação vs resultado) | ✅ Ajustado |
| 9 | Defeito pós-conclusão não apaga histórico — atualiza peças boas | ✅ Ajustado |
| 10 | Saldo desconta só componentes de origem interna | ✅ Ajustado |
| 11 | Contadores calculados do histórico, sem reset manual | ✅ Ajustado |
| 12 | Ordem SQL respeita dependências (produções antes de contadores/views) | ✅ Corrigido |
| 13 | Uso de componente em tabela separada (`product_component_usage`) | ✅ Corrigido |
| 14 | Produto é definição; peça fabricável é registro com contador | ✅ Esclarecido |
| 15 | Views com fuso horário da fábrica (`Europe/Madrid`) | ✅ Corrigido |
| 16 | `CHECK (quantity_needed > 0)` na composição | ✅ Corrigido |
| 17 | Trigger valida mesma fábrica + tipos (`produto_final` compõe, `subconjunto` é composto) | ✅ Corrigido |
| 18 | Contador atualizado via trigger transacional (`ON CONFLICT`) | ✅ Corrigido |
| 19 | RLS bloqueia INSERT/UPDATE direto em `piece_counters` | ✅ Corrigido |
| 20 | Trigger `SECURITY DEFINER` + `search_path` fixo (bypassa RLS corretamente) | ✅ Corrigido |
| 21 | `CHECK (quantity > 0)` em produções e `CHECK (quantity_used > 0)` em usos | ✅ Corrigido |
| 22 | Trigger valida uso: produção corresponde ao produto + mesma fábrica | ✅ Corrigido |
| 23 | Composição em N níveis (subconjunto pode conter subconjuntos/componentes básicos) | ✅ Corrigido |
| 24 | OWNER explícito da função (`system_user`) + search_path restritivo | ✅ Corrigido |
| 25 | Validação da fábrica do componente em `validate_component_usage` | ✅ Corrigido |
| 26 | Trigger `prevent_composition_cycles` com CTE recursiva | ✅ Corrigido |
| 27 | `componente_basico` não pode receber componentes | ✅ Corrigido |
| 28 | Uso valida se componente está na composição do produto | ✅ Corrigido |
| 29 | `system_user` configurado: `NOLOGIN`, proprietário da tabela, `ALTER FUNCTION OWNER` na migração | ✅ Corrigido |
| 30 | `pg_advisory_xact_lock` serializa validação de ciclos por fábrica | ✅ Corrigido |
| 31 | `search_path = pg_catalog, public` + referências qualificadas (`public.table`) | ✅ Corrigido |
| 32 | `validate_composition` com `SECURITY DEFINER` + `IS DISTINCT FROM` (trata NULL) | ✅ Corrigido |
| 33 | `GRANT CREATE ON SCHEMA public` pra `system_user` | ✅ Corrigido |
| 34 | Chaves estrangeiras compostas `(factory_id, id)` garantem correspondência | ✅ Corrigido |
| 35 | Privilégio mínimo: só `update_piece_counter` é `SECURITY DEFINER` | ✅ Corrigido |
| 36 | Validações usam `SECURITY INVOKER` (RLS do usuário) | ✅ Corrigido |
| 37 | FKs compostas em `piece_productions` e `product_component_usage` | ✅ Corrigido |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
