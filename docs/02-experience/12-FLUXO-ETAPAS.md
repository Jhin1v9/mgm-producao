# 12-FLUXO-ETAPAS.md — Gestão de Produção e Fluxo Entre Etapas

> **Status:** DRAFT v2 — 4 ajustes técnicos aplicados, aguardando aprovação final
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
| **Produto** | Produto final entregue pela fábrica | Não (é o topo) | Contenedor de basura |
| **Peça fabricável** | Peça ou subconjunto com contador próprio | Sim | Lateral com furo, Lateral sem furo |
| **Etapa de fabricação** | Operação configurável com nome, descrição e foto | Não | Corte, Dobra, Solda, Montagem |
| **Relacionamento** | Quais peças fabricáveis compõem um produto | — | 1 Contenedor = 1 Lat. c/ furo + 1 Lat. s/ furo |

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
-- PEÇAS FABRICÁVEIS (qualquer peça com contador próprio)
-- Pode ser subconjunto (lateral) ou produto final (contenedor)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE fabricable_pieces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,           -- "Lateral com furo"
  description TEXT,
  photo_url TEXT NOT NULL,              -- foto da peça pronta
  piece_type VARCHAR(20) NOT NULL       -- 'subconjunto' | 'produto_final'
    CHECK (piece_type IN ('subconjunto','produto_final')),

  -- Se é subconjunto: pode compor um ou vários produtos
  -- Se é produto_final: é o topo da cadeia

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- COMPOSIÇÃO: PRODUTO ← SUBCONJUNTO (N:N com quantidade)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE product_composition (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  product_id UUID NOT NULL REFERENCES fabricable_pieces(id),      -- contenedor
  component_piece_id UUID NOT NULL REFERENCES fabricable_pieces(id), -- lateral

  quantity_needed INTEGER NOT NULL DEFAULT 1,  -- quantas laterais por contenedor

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(product_id, component_piece_id),
  CHECK (product_id != component_piece_id)  -- não compõe a si mesmo
);

-- ═══════════════════════════════════════════════════════════
-- CONTADOR DE PRODUÇÃO POR PEÇA
-- Cache agregado — a FONTE DE VERDADE é piece_productions
-- Nunca resetar manualmente; recalcular a partir do histórico
-- ═══════════════════════════════════════════════════════════
CREATE TABLE piece_counters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL REFERENCES fabricable_pieces(id),

  total_produced INTEGER NOT NULL DEFAULT 0,      -- total acumulado (cache)

  last_produced_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id)
);

-- View pra períodos (calculada do histórico, sem reset manual)
CREATE VIEW piece_production_daily AS
SELECT
  factory_id,
  piece_id,
  DATE(produced_at) as production_date,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE(produced_at);

CREATE VIEW piece_production_weekly AS
SELECT
  factory_id,
  piece_id,
  DATE_TRUNC('week', produced_at) as production_week,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE_TRUNC('week', produced_at);

CREATE VIEW piece_production_monthly AS
SELECT
  factory_id,
  piece_id,
  DATE_TRUNC('month', produced_at) as production_month,
  SUM(quantity) as produced
FROM piece_productions
GROUP BY factory_id, piece_id, DATE_TRUNC('month', produced_at);

-- ═══════════════════════════════════════════════════════════
-- REGISTRO DE PRODUÇÃO (quando operador conclui uma peça)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE piece_productions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  piece_id UUID NOT NULL REFERENCES fabricable_pieces(id),
  operator_id UUID NOT NULL REFERENCES profiles(id),
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),

  produced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quantity INTEGER NOT NULL DEFAULT 1,           -- quantas unidades de uma vez

  -- Se foi usada pra compor um produto maior
  used_in_product_id UUID REFERENCES fabricable_pieces(id),
  used_in_production_id UUID REFERENCES piece_productions(id),

  -- Origem do componente usado (pra saldo correto)
  component_origin VARCHAR(20) CHECK (component_origin IN ('internal','external')),
  -- 'internal' = veio da produção da fábrica (desconta do saldo)
  -- 'external' = trouxe de fora (não desconta do saldo)

  notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE fabricable_pieces ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_composition ENABLE ROW LEVEL SECURITY;
ALTER TABLE piece_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE piece_productions ENABLE ROW LEVEL SECURITY;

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

CREATE POLICY "counters_select" ON piece_counters
  FOR SELECT USING (factory_id = get_user_factory());

CREATE POLICY "productions_insert" ON piece_productions
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );
CREATE POLICY "productions_select" ON piece_productions
  FOR SELECT USING (factory_id = get_user_factory());

-- Índices
CREATE INDEX idx_composition_product ON product_composition(product_id);
CREATE INDEX idx_composition_component ON product_composition(component_piece_id);
CREATE INDEX idx_productions_piece ON piece_productions(piece_id, produced_at DESC);
CREATE INDEX idx_productions_operator ON piece_productions(operator_id, produced_at DESC);
```

---

## Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| Peças produzidas por dia | Count piece_productions por dia | Acompanhar ritmo |
| Saldo de subconjuntos | laterais_produzidas - laterais_realmente_usadas | Planejar montagem |

**Origem do componente:** quando o operador monta um contenedor, ele informa se as laterais vieram da produção interna ou de fora. O saldo só desconta as de origem interna.
| Gargalo de produção | Peça com menor produção relativa à necessidade | Onde focar |
| Tempo médio entre etapas | AVG(contenedor.produced_at - lateral.produced_at) | Lead time |
| Retrabalho rate | Count defeitos / Count produções | Qualidade |

---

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

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
