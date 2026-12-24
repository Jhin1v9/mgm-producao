# 11-FALTA-MATERIAL.md — Controle de Falta de Materiais + Estrutura de Produto

> **Status:** ✅ CONFIRMADO — todas as decisões do owner fechadas
> **Última atualização:** 2026-12-23
> **Brainstorm owner:** 2026-12-23 (v1 + refinamentos v2)

---

## Visão de arquitetura

O TASUKETE ROBOTS não controla apenas ciclos de robôs. Ele entende a **estrutura completa do produto**:

```
PRODUTO FINAL
  └── Etapas de fabricação
        └── Componentes de cada etapa
              └── Falta de material (identificação visual)
```

**Três cadastros relacionados, mas independentes:**

1. **Produtos** — o produto final (Container de basura)
2. **Etapas de produção** — o que está sendo fabricado (Lateral esquerda, Lateral direita, Montagem)
3. **Componentes e materiais** — os ferros individuais de cada etapa

Isso evita duplicar materiais e permite que um mesmo componente seja usado em diferentes produtos ou etapas. Futuramente, dá pra calcular quantos componentes são necessários pra fabricar cada produto completo.

---

## 1. Cadastro de produto final

| Campo | Obrigatório | Exemplo |
|---|---|---|
| Nome | Sim | Container de basura |
| Descrição | Não | Container 800L com tampa |
| Fotografia | Sim | [foto do produto montado] |
| Meta de produção | Não | 8000 unidades |
| Prazo | Não | 15/01/2027 |

---

## 2. Cadastro de etapas de fabricação

Cada produto pode ter **quantas etapas forem necessárias** — 2, 5, 10, qualquer número.

### Campos de cada etapa

| Campo | Obrigatório | Nota |
|---|---|---|
| Nome | Sim | "Lateral esquerda" |
| Descrição | Sim | O que essa etapa produz |
| Fotografia | Sim | Referência visual da etapa |
| Componentes utilizados | Sim | Lista de componentes |

### O que NÃO vai na etapa

| Campo | Por quê |
|---|---|
| ~~Robô responsável~~ | Irrelevante — os moldes podem mudar de máquina a qualquer momento |
| ~~Mesa utilizada~~ | Desnecessário — a mesa já é identificada pelo contexto de operação do app |

> **Decisão arquitetural:** a etapa representa **o que** está sendo fabricado, não **onde** ou **em qual máquina**. O contexto (mesa, robô) vem da operação atual do operador.

### Exemplo real — Container de basura

```
PRODUTO: Container de basura

ETAPA 1 — Lateral esquerda
  Descrição: Montagem da lateral esquerda do container
  Foto: [referência visual]
  Componentes:
    • Ferro lateral esquerdo
    • Ferro lateral direito
    • Ferro superior
    • Ferro intermediário
    • Pezinho

ETAPA 2 — Lateral direita
  Descrição: Montagem da lateral direita do container
  Foto: [referência visual]
  Componentes:
    • Ferro lateral esquerdo
    • Ferro lateral direito
    • Ferro superior
    • Ferro intermediário
    • Pezinho
    • Ferro com furo

ETAPA 3 — Montagem do container
  Descrição: União das laterais + componentes estruturais
  Foto: [referência visual]
  Componentes:
    • Lateral esquerda pronta
    • Lateral direita pronta
    • Ferros de união
    • Componentes adicionais

[➕ ADICIONAR ETAPA]
```

---

## 3. Cadastro de componentes

Cada componente é um material individual usado numa etapa.

| Campo | Obrigatório | Exemplo |
|---|---|---|
| Nome | Sim | Ferro com furo superior |
| Fotografia | Sim | Foto do componente isolado |
| Posição na peça | Sim | Lateral esquerda |
| Código interno | Não | Se existir na fábrica |

**Um mesmo componente pode aparecer em múltiplas etapas e múltiplos produtos.**

---

## 4. Cadastro colaborativo — todos podem criar

### Regra oficial

| Perfil | Criar peças | Criar etapas | Criar componentes |
|---|---|---|---|
| Operador | ✅ | ✅ | ✅ |
| Soldador | ✅ | ✅ | ✅ |
| Chefe de Fábrica | ✅ | ✅ | ✅ |
| OWNER | ✅ | ✅ | ✅ |

### Regras complementares

- Qualquer operador ou soldador pode cadastrar uma peça nova
- Pode adicionar etapas e componentes com fotografias
- A peça fica disponível para utilização **imediatamente** — sem aprovação prévia
- O sistema registra **quem criou e quando**
- Todas as alterações ficam no **histórico auditável**
- O OWNER mantém **visibilidade e rastreabilidade**, mas não vira gargalo pro cadastro

### Princípio

> Quem trabalha diariamente com os materiais conhece as peças. O app deve permitir que esse conhecimento seja incorporado direto à produção.

---

## 5. Fluxo na operação — falta de material

### Contexto

Operador está na **mesa 2**, fabricando **Lateral esquerda**.

### Passo a passo

```
┌─────────────────────────────────────────────────────────────┐
│  1. ROBÔ PARADO / FALTA DE MATERIAL                         │
│     ↓                                                        │
│  2. APP PERGUNTA: QUAL ETAPA VOCÊ ESTÁ FABRICANDO?          │
│     ┌───────────────────────────────────────────────────┐    │
│     │  ○ Lateral esquerda                              │    │
│     │  ○ Lateral direita                               │    │
│     │  ○ Montagem do container                         │    │
│     │  ○ Outra peça                                    │    │
│     └───────────────────────────────────────────────────┘    │
│     ↓                                                        │
│  3. APP MOSTRA COMPONENTES DAQUELA ETAPA                     │
│     (cards com foto — biblioteca visual)                     │
│     ┌───────────────────────────────────────────────────┐    │
│     │  📷 Pezinho                                       │    │
│     │  📷 Ferro lateral esquerdo                        │    │
│     │  📷 Ferro com furo                                │    │
│     │  [➕ Cadastrar novo componente]                   │    │
│     └───────────────────────────────────────────────────┘    │
│     ↓                                                        │
│  4. OPERADOR SELECIONA O COMPONENTE                          │
│     ↓                                                        │
│  5. SISTEMA IDENTIFICA AUTOMATICAMENTE:                      │
│     • Mesa: Mesa 2 (do contexto de operação)                │
│     • Robô: Robô da mesa 2                                  │
│     • Operador: matrícula logada                            │
│     • Horário: now()                                        │
│     • Etapa: Lateral esquerda                               │
│     • Componente: Pezinho                                   │
│     ↓                                                        │
│  6. NOTIFICAÇÃO PRO OWNER + CHEFE DE FÁBRICA                 │
│     Com foto, etapa, componente, mesa, robô, operador        │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Sistema de alertas progressivos

Três níveis de severidade. **Cada mudança de estado gera um novo evento e uma nova notificação.**

### Nível 1 — Aviso preventivo ("está acabando")

| Campo | Valor |
|---|---|
| Gatilho | Operador informa que material está acabando |
| Registro | Componente + fotografia |
| Notificação | OWNER + Chefe de Fábrica |
| Status | Pendente até resolvido |
| Produção | Não afetada |

### Nível 2 — Pedido de reposição urgente ("acabou")

| Campo | Valor |
|---|---|
| Gatilho | Operador registra a ocorrência novamente |
| Sistema | Detecta que já existia aviso preventivo |
| Notificação | Nova notificação com **prioridade maior** |
| Status | Pendente — produção comprometida |
| Produção | Pode continuar, mas comprometida |

### Nível 3 — Robô parado por falta de material

| Campo | Valor |
|---|---|
| Gatilho | Registra a parada efetiva |
| Sistema | Identifica robô, mesa e etapa |
| Registro | Horário de início da parada |
| Notificação | **Prioridade crítica** |
| Status | Pendente — produção parada |
| Produção | **PARADA** |

### Regra fundamental

> **O aviso ACABANDO nunca substitui o ACABOU.** Cada nível é um evento independente com sua própria notificação, timestamp e histórico.

---

## 7. Histórico e responsabilidade

Cada evento registra:

| Campo | Descrição |
|---|---|
| Quem registrou | Operador (matrícula) |
| Quando registrou | Timestamp exato |
| Quem recebeu a notificação | OWNER, Chefe de Fábrica |
| Quando reconheceu | Timestamp de leitura |
| Quem resolveu | Responsável pela reposição |
| Quando resolveu | Timestamp de resolução |
| Tempo total | Resolução - Registro |

---

## 8. Telas do app

### 8.1 Operador — seleção de etapa

```
┌─────────────────────────┐
│  📦 FALTA DE MATERIAL   │
├─────────────────────────┤
│                         │
│  Mesa 02 · Robô 1       │
│  Operador: 0801         │
│                         │
│  Qual etapa você está   │
│  fabricando?            │
│                         │
│  ┌───────────────────┐  │
│  │ 📷 Lateral        │  │
│  │    esquerda       │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Lateral        │  │
│  │    direita        │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Montagem do    │  │
│  │    container      │  │
│  └───────────────────┘  │
│                         │
│  [➕ OUTRA PEÇA]        │
│                         │
└─────────────────────────┘
```

### 8.2 Operador — seleção de componente

```
┌─────────────────────────┐
│  📦 LATERAL ESQUERDA    │
├─────────────────────────┤
│                         │
│  Qual componente está   │
│  faltando?              │
│                         │
│  ┌───────────────────┐  │
│  │ 📷 Ferro lateral  │  │
│  │    esquerdo       │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Ferro lateral  │  │
│  │    direito        │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Pezinho        │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Ferro superior │  │
│  └───────────────────┘  │
│                         │
│  [➕ CADASTRAR NOVO]    │
│                         │
└─────────────────────────┘
```

### 8.3 Operador — cadastro de novo componente

```
┌─────────────────────────┐
│  ➕ NOVO COMPONENTE     │
├─────────────────────────┤
│                         │
│  📷 [Tirar foto] *      │
│     ou                  │
│     [Escolher da galeria]│
│                         │
│  * Obrigatório          │
│                         │
│  Nome:                  │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  Posição na peça:       │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  Código interno (opc.): │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  [SALVAR]               │
│                         │
└─────────────────────────┘
```

### 8.4 Notificação OWNER + Chefe

```
┌─────────────────────────────────────────────────────────┐
│  🔴 ROBÔ PARADO — FALTA DE MATERIAL (CRÍTICO)           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────┐                                            │
│  │  📷     │  Pezinho                                    │
│  │  [foto] │  Container · Lateral esquerda               │
│  └─────────┘                                            │
│                                                         │
│  Nível: 🔴 CRÍTICO — Robô parado                        │
│  Robô: Robô 1 · Mesa 02                                │
│  Operador: 0801 (Léo)                                   │
│  Horário: 14:32                                         │
│  Parada iniciada: 14:32                                 │
│                                                         │
│  [VER FOTO] [VER HISTÓRICO] [MARCAR RESOLVIDO]          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 8.5 Biblioteca visual — etapa Lateral esquerda

```
┌─────────────────────────────────────────────────────────┐
│  📚 LATERAL ESQUERDA — COMPONENTES                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │   📷     │ │   📷     │ │   📷     │               │
│  │  [foto]  │ │  [foto]  │ │  [foto]  │               │
│  │          │ │          │ │          │               │
│  │ Ferro    │ │ Ferro    │ │ Pezinho  │               │
│  │ lateral  │ │ lateral  │ │          │               │
│  │ esquerdo │ │ direito  │ │          │               │
│  │          │ │          │ │          │               │
│  │ Faltou   │ │ Faltou   │ │ Faltou   │               │
│  │ 3x       │ │ 1x       │ │ 5x       │               │
│  └──────────┘ └──────────┘ └──────────┘               │
│                                                         │
│  [➕ ADICIONAR COMPONENTE]                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 9. Schema do banco

```sql
-- ═══════════════════════════════════════════════════════════
-- PRODUTOS (peças completas)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,           -- "Container de basura"
  description TEXT,                     -- descrição do produto
  photo_url TEXT NOT NULL,              -- foto do produto montado
  production_goal INTEGER,              -- meta (opcional)
  deadline DATE,                        -- prazo (opcional)

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- ETAPAS DE FABRICAÇÃO
-- ═══════════════════════════════════════════════════════════
CREATE TABLE product_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  stage_order INTEGER NOT NULL,         -- ordem sequencial (1, 2, 3...)
  name VARCHAR(100) NOT NULL,           -- "Lateral esquerda"
  description TEXT NOT NULL,            -- o que essa etapa produz
  photo_url TEXT NOT NULL,              -- referência visual da etapa

  -- SEM robô_id — moldes mudam de máquina
  -- SEM mesa_id — mesa vem do contexto de operação

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(product_id, stage_order),
  UNIQUE(product_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- COMPONENTES (materiais individuais)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  name VARCHAR(100) NOT NULL,           -- "Ferro com furo superior"
  photo_url TEXT NOT NULL,              -- foto do componente isolado
  position_hint VARCHAR(100),           -- "Lateral esquerda" (posição típica)
  internal_code VARCHAR(50),            -- código interno (opcional)

  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, name)
);

-- ═══════════════════════════════════════════════════════════
-- VÍNCULO: ETAPA ↔ COMPONENTE (N:N)
-- Um componente pode estar em várias etapas
-- Uma etapa tem vários componentes
-- ═══════════════════════════════════════════════════════════
-- Migração não destrutiva: adicionar UNIQUE(factory_id, id) às tabelas-pai
-- Necessário para FKs compostas em stage_components
ALTER TABLE product_stages 
  ADD CONSTRAINT product_stages_factory_id_id_key UNIQUE (factory_id, id);

ALTER TABLE components 
  ADD CONSTRAINT components_factory_id_id_key UNIQUE (factory_id, id);

-- Recriar stage_components com FKs compostas (preservando dados)
-- Passo 1: adicionar colunas temporárias para nova estrutura
ALTER TABLE stage_components 
  ADD CONSTRAINT stage_components_factory_stage_key 
  FOREIGN KEY (factory_id, stage_id) 
  REFERENCES product_stages(factory_id, id) 
  ON DELETE CASCADE;

ALTER TABLE stage_components 
  ADD CONSTRAINT stage_components_factory_component_key 
  FOREIGN KEY (factory_id, component_id) 
  REFERENCES components(factory_id, id);

-- Passo 2: remover FKs simples antigas (se existirem)
ALTER TABLE stage_components 
  DROP CONSTRAINT IF EXISTS stage_components_stage_id_fkey;

ALTER TABLE stage_components 
  DROP CONSTRAINT IF EXISTS stage_components_component_id_fkey;

-- Passo 3: atualizar UNIQUE para incluir factory_id
ALTER TABLE stage_components 
  DROP CONSTRAINT IF EXISTS stage_components_stage_id_component_id_key;

ALTER TABLE stage_components 
  ADD CONSTRAINT stage_components_factory_stage_component_key 
  UNIQUE (factory_id, stage_id, component_id);

-- ═══════════════════════════════════════════════════════════
-- EVENTOS DE FALTA DE MATERIAL (alertas progressivos)
-- ═══════════════════════════════════════════════════════════
CREATE TYPE material_shortage_level AS ENUM (
  'running_low',      -- Nível 1: está acabando
  'urgent_restock',   -- Nível 2: acabou, reposição urgente
  'critical_stop'     -- Nível 3: robô parado
);

CREATE TABLE material_shortage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Contexto de operação (automático)
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  operator_id UUID NOT NULL REFERENCES profiles(id),

  -- O que está sendo fabricado
  product_id UUID NOT NULL REFERENCES products(id),
  stage_id UUID NOT NULL REFERENCES product_stages(id),
  component_id UUID NOT NULL REFERENCES components(id),

  -- Nível do alerta
  level material_shortage_level NOT NULL,

  -- Registro
  event_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  photo_url TEXT,                       -- foto do momento (opcional)
  notes TEXT,                           -- observações do operador

  -- Reconhecimento (quem viu a notificação)
  acknowledged_by UUID REFERENCES profiles(id),
  acknowledged_at TIMESTAMPTZ,

  -- Resolução
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES profiles(id),
  resolution_notes TEXT,

  -- Tempo total (generated column)
  resolution_minutes INTEGER GENERATED ALWAYS AS (
    CASE WHEN resolved_at IS NOT NULL
      THEN EXTRACT(EPOCH FROM (resolved_at - event_at)) / 60
      ELSE NULL END
  ) STORED,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- RLS
-- ═══════════════════════════════════════════════════════════
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE components ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_shortage_events ENABLE ROW LEVEL SECURITY;

-- Todos os roles da fábrica podem ler
CREATE POLICY "products_select" ON products
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "stages_select" ON product_stages
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "components_select" ON components
  FOR SELECT USING (factory_id = get_user_factory());
CREATE POLICY "stage_components_select" ON stage_components
  FOR SELECT USING (factory_id = get_user_factory());

-- Qualquer um pode criar (decisão do owner: operadores criam peças)
CREATE POLICY "products_insert" ON products
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "stages_insert" ON product_stages
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "components_insert" ON components
  FOR INSERT WITH CHECK (factory_id = get_user_factory());
CREATE POLICY "stage_components_insert" ON stage_components
  FOR INSERT WITH CHECK (factory_id = get_user_factory());

-- Edição: qualquer um pode (decisão do owner)
CREATE POLICY "products_update" ON products
  FOR UPDATE USING (factory_id = get_user_factory());
CREATE POLICY "stages_update" ON product_stages
  FOR UPDATE USING (factory_id = get_user_factory());
CREATE POLICY "components_update" ON components
  FOR UPDATE USING (factory_id = get_user_factory());

-- Eventos de falta: operador insere, todos leem
CREATE POLICY "shortage_events_insert" ON material_shortage_events
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );
CREATE POLICY "shortage_events_select" ON material_shortage_events
  FOR SELECT USING (factory_id = get_user_factory());

-- ═══════════════════════════════════════════════════════════
-- ÍNDICES
-- ═══════════════════════════════════════════════════════════
CREATE INDEX idx_stages_product ON product_stages(product_id, stage_order);
CREATE INDEX idx_stage_components_stage ON stage_components(stage_id);
CREATE INDEX idx_stage_components_component ON stage_components(component_id);
CREATE INDEX idx_shortage_events_component ON material_shortage_events(component_id, event_at DESC);
CREATE INDEX idx_shortage_events_level ON material_shortage_events(level, event_at DESC);
CREATE INDEX idx_shortage_events_date ON material_shortage_events(event_at DESC);
```

---

## 10. Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| Componente que mais falta | Count group by component_id | Priorizar estoque |
| Etapa com mais faltas | Count group by stage_id | Identificar gargalos |
| Produto com mais faltas | Count group by product_id | Problemas de supply |
| Tempo médio de resolução | AVG(resolution_minutes) | Agilidade da reposição |
| Faltas por nível | Count group by level | Padrão de severidade |
| Faltas por dia/semana/mês | Count por período | Tendências |
| Tempo médio entre níveis | AVG(nível2 - nível1), AVG(nível3 - nível2) | Velocidade de esgotamento |

---

## 11. Decisões do owner (registradas)

| # | Decisão | Status |
|---|---|---|
| 1 | Estrutura: Produto → Etapas → Componentes (3 cadastros) | ✅ Confirmado |
| 2 | Etapa SEM robô (moldes mudam de máquina) | ✅ Confirmado |
| 3 | Etapa SEM mesa (mesa = contexto de operação) | ✅ Confirmado |
| 4 | Qualquer operador pode criar peças/etapas/componentes | ✅ Confirmado |
| 5 | Alertas progressivos: Acabando → Acabou → Parada crítica | ✅ Confirmado |
| 6 | Cada nível gera evento independente + notificação | ✅ Confirmado |
| 7 | **Sem controle de estoque** — app não conta materiais, não estima esgotamento, não alerta estoque baixo | ✅ Confirmado |

## 12. Pedido colaborativo de reposição

Quando um componente muda pra **ACABOU**, o sistema envia mensagem pra **todos os trabalhadores ativos no turno**:

```
┌─────────────────────────────────────────┐
│  📦 Falta de material                   │
│                                         │
│  🔴 ACABOU                             │
│                                         │
│  O material Pezinho acabou na           │
│  Mesa 2 — Robô 3.                     │
│                                         │
│  Alguém pode ir buscar mais peças?      │
│                                         │
│  [🙋 EU POSSO BUSCAR!]                │
│                                         │
└─────────────────────────────────────────┘
```

### Como funciona

| Regra | Descrição |
|---|---|
| **Notificação pra todos** | Operadores, soldadores e chefia ativos no turno |
| **Aceitação voluntária** | Qualquer pessoa responde "Eu posso buscar!" |
| **Responsável identificado** | Sistema registra quem ficou responsável |
| **Sem obrigação** | Quem tá ocupado ignora — não é tarefa obrigatória nem cobrança |
| **Sem duplicidade** | Quando alguém aceita, os outros veem "João já vai buscar" |
| **Habilitação respeitada** | Quem transportar precisa ter autorização pra conduzir veículo/paletes |

### Distinção importante

Isso **não substitui** os 3 níveis de falta:

| Nível | O que dispara |
|---|---|
| ACABANDO | Só notificação OWNER + Chefe |
| **ACABOU** | **Notificação + pedido colaborativo** |
| PARADA CRÍTICA | Notificação crítica + pedido colaborativo |

### Tom da comunicação

> Amigável, sem tom de ordem da chefia. É literalmente alguém da equipe dizendo: *"Acabou aqui, alguém consegue buscar?"*

**Ideia central:** se um trabalhador tá ocupado, outro que tá disponível pode ajudar — independente de ser operador, soldador ou chefe.

### Schema adicional

```sql
-- Pedidos colaborativos de reposição
CREATE TABLE restock_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Vinculado ao evento de falta (NOT NULL + UNIQUE = uma solicitação por ocorrência)
  shortage_event_id UUID NOT NULL UNIQUE REFERENCES material_shortage_events(id),

  -- Quem aceitou buscar
  accepted_by UUID REFERENCES profiles(id),
  accepted_at TIMESTAMPTZ,

  -- Status
  status VARCHAR(20) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','accepted','completed','cancelled')),

  -- Quando completou
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES profiles(id),

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE restock_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "restock_select" ON restock_requests
  FOR SELECT USING (factory_id = get_user_factory());

-- UPDATE direto revogado — aceitação só via RPC
REVOKE UPDATE ON restock_requests FROM PUBLIC, anon, authenticated, service_role;

-- RPC transacional: aceitar reposição (decisão owner 2026-12-24)
-- Só trabalhadores ATIVOS no turno atual podem aceitar
-- Papéis elegíveis: OPERARIO, SOLDADOR, CHEFE_FABRICA, SUPERVISOR
-- OWNER e MANTIMENTO: só se associados ao turno e habilitados
-- Proprietário: app_runtime (confirmar com ALTER FUNCTION ... OWNER TO app_runtime)
-- Falha segura: se turno ou habilitação não puderem ser validados, NÃO permite aceitação
-- Timezone: Europe/Madrid (fábrica em Martorelles)
CREATE OR REPLACE FUNCTION public.accept_restock_request(p_request_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_request RECORD;
  v_user_id UUID;
  v_factory_id UUID;
  v_profile_id UUID;
  v_app_role TEXT;
  v_has_active_shift BOOLEAN;
  v_local_now TIMESTAMP WITHOUT TIME ZONE;
  v_now TIME;
  v_today DATE;
  v_work_date DATE;
  v_current_shift_id UUID;
  v_active_shift_count INT;
BEGIN
  -- 1. Identidade obrigatória
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  -- 2. Fábrica ativa (arquitetura Fase B)
  v_factory_id := auth.user_factory();
  IF v_factory_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem fábrica ativa');
  END IF;

  -- 3. Profile = auth.users.id (1:1 garantido na arquitetura)
  v_profile_id := v_user_id;

  -- 4. Role do trabalhador — ALLOWLIST explícita
  v_app_role := auth.user_role();
  IF v_app_role IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Role não encontrada');
  END IF;

  -- Papéis autorizados: OPERARIO, SOLDADOR, CHEFE_FABRICA, SUPERVISOR, OWNER
  -- MANTIMENTO: bloqueado até ter validação real de habilitação
  -- Qualquer outro valor de papel: bloqueado (PARCEIRO não é papel — é relação
  -- operacional entre trabalhadores; ver 14-PARCEIROS.md — e não concede elegibilidade)
  IF v_app_role NOT IN ('OPERARIO', 'SOLDADOR', 'CHEFE_FABRICA', 'SUPERVISOR', 'OWNER') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Papel não autorizado para reposição');
  END IF;

  -- 5. Referência temporal única — timezone Europe/Madrid
  v_local_now := NOW() AT TIME ZONE 'Europe/Madrid';
  v_now := v_local_now::TIME;
  v_today := v_local_now::DATE;

  -- 6. Buscar turno ativo — tratamento de turnos que atravessam a meia-noite
  -- Primeiro: contar quantos turnos estão ativos (falha segura se sobrepostos)
  SELECT COUNT(*) INTO v_active_shift_count
  FROM public.shifts s
  WHERE s.factory_id = v_factory_id
    AND s.is_active = true
    AND (
      (s.start_time < s.end_time AND v_now >= s.start_time AND v_now < s.end_time)
      OR
      (s.start_time > s.end_time AND (v_now >= s.start_time OR v_now < s.end_time))
    );

  -- Falha segura: turnos sobrepostos = configuração incorreta
  IF v_active_shift_count = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Fora de horário de turno');
  END IF;

  IF v_active_shift_count > 1 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Configuração de turnos sobrepostos — contate supervisor');
  END IF;

  -- Agora sim: pegar o único turno ativo
  SELECT s.id INTO v_current_shift_id
  FROM public.shifts s
  WHERE s.factory_id = v_factory_id
    AND s.is_active = true
    AND (
      (s.start_time < s.end_time AND v_now >= s.start_time AND v_now < s.end_time)
      OR
      (s.start_time > s.end_time AND (v_now >= s.start_time OR v_now < s.end_time))
    )
  LIMIT 1;

  -- 7. Calcular work_date correto
  -- Turno diurno: work_date = hoje
  -- Turno noturno antes da meia-noite (ex: 22h): work_date = hoje
  -- Turno noturno depois da meia-noite (ex: 02h): work_date = ontem
  SELECT 
    CASE 
      WHEN s.start_time < s.end_time THEN v_today  -- diurno
      WHEN v_now >= s.start_time THEN v_today       -- noturno, antes da meia-noite
      ELSE v_today - 1                               -- noturno, depois da meia-noite
    END INTO v_work_date
  FROM public.shifts s
  WHERE s.id = v_current_shift_id;

  -- 8. Verificar se o trabalhador está associado a ESTE turno nesta data
  SELECT EXISTS (
    SELECT 1 FROM public.operator_shifts
    WHERE operator_id = v_profile_id
      AND shift_id = v_current_shift_id
      AND work_date = v_work_date
  ) INTO v_has_active_shift;

  IF NOT v_has_active_shift THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'Trabalhador não está no turno ativo'
    );
  END IF;

  -- 9. Bloqueio de concorrência + estado
  SELECT * INTO v_request
  FROM public.restock_requests
  WHERE id = p_request_id
    AND factory_id = v_factory_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Pedido não encontrado');
  END IF;

  IF v_request.status != 'open' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Já aceito por outro trabalhador');
  END IF;

  -- 10. Atualização atômica
  UPDATE public.restock_requests
  SET status = 'accepted',
      accepted_by = v_profile_id,
      accepted_at = now()
  WHERE id = p_request_id;

  RETURN jsonb_build_object('success', true, 'request_id', p_request_id);
END;
$$;

-- Confirma proprietário explícito
ALTER FUNCTION public.accept_restock_request(UUID) OWNER TO app_runtime;

GRANT EXECUTE ON FUNCTION public.accept_restock_request(UUID) TO authenticated;

-- Privilégios mínimos para app_runtime
GRANT USAGE ON SCHEMA public TO app_runtime;
GRANT SELECT, UPDATE ON public.restock_requests TO app_runtime;
GRANT SELECT ON public.operator_shifts TO app_runtime;

-- Política RLS para app_runtime (necessária com RLS ativo)
CREATE POLICY "app_runtime_restock_update"
  ON public.restock_requests
  FOR UPDATE
  TO app_runtime
  USING (true);

CREATE POLICY "app_runtime_operator_shifts_select"
  ON public.operator_shifts
  FOR SELECT
  TO app_runtime
  USING (true);
```

---

## 13. Decisões do owner (sem controle de estoque)

> **Regra oficial:** o TASUKETE ROBOTS **não faz gestão de estoque**. O módulo é de **comunicação e gestão de falta de materiais** — não de contagem.

### O que NÃO teremos

| ❌ Eliminado | Motivo |
|---|---|
| Quantidade inicial de materiais | Cria trabalho administrativo pro operador |
| Estoque mínimo | O app não decide quando tá acabando |
| Contagem de peças recebidas | Fora do escopo |
| Contagem de peças consumidas | Fora do escopo |
| Estimativa automática de esgotamento | Quem conhece a situação real é o operador |
| Alertas automáticos de estoque baixo | Substituído pelo aviso manual do operador |

### Princípio

> **O aplicativo não decide quando está acabando.** Quem conhece a situação real do material é o operador ou soldador. O app é canal de comunicação, não sistema de inventário.

## 13. Decisões do owner (fotografia)

| # | Decisão | Status |
|---|---|---|
| 8 | **Fotografia obrigatória** no registro de componente | ✅ Confirmado |

> Toda peça, etapa e componente **precisa de foto** no cadastro. Sem foto, não salva. A identificação visual é a base do módulo — sem ela, o operador não consegue escolher rápido na biblioteca.

## 14. Decisões do owner (código interno)

| # | Decisão | Status |
|---|---|---|
| 9 | **Código interno opcional** — regra oficial completa | ✅ Confirmado |
| 10 | **Pedido colaborativo de reposição** — ACABOU dispara 'Eu posso buscar!' pra todos no turno | ✅ Confirmado |

**Regra oficial — Código interno de componentes:**

- **Opcional:** o operador pode cadastrar o componente sem código
- **Sem geração automática:** o app não inventa códigos internos
- **Anti-duplicidade:** se o código já existir, informa qual componente está associado e oferece reutilizá-lo
- **Busca:** permite pesquisar por nome ou código
- **Notificações:** mostra o código somente quando estiver cadastrado
- **Biblioteca visual:** fotografia e nome continuam sendo as principais formas de identificação

**Detalhe importante:** o código interno identifica o **componente**, não a **ocorrência** de falta de material. Se o Pezinho FP-1023 faltar dez vezes, continua tendo um único componente cadastrado e dez ocorrências no histórico.

> Não vamos transformar um recurso útil em mais uma obrigação pra quem tá trabalhando na produção.

---

**Módulo de Falta de Material — TODAS as decisões fechadas ✅**

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
