# 06-SOLDADOR-APP.md — App do Soldador (Completo)

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-21
> **Brainstorm owner:** 2026-12-21 (correções aplicadas)

---

## Quem é o Soldador

| Aspecto | Detalhe |
|---|---|
| **Papel** | Solda manual (sem máquina), criador de peças e utillajes |
| **Autoridade** | Braço direito do chefe de fábrica — vê tudo que Admin vê |
| **Turno** | Mais longo, mais livre, sem timer obrigatório |
| **Meta** | Não tem meta individual — meta é por peça (total) |

---

## Funcionalidades do Soldador

### 1. Criar Peça (autonomia total)

```
┌─────────────────────────┐
│  ➕ CRIAR PEÇA          │
├─────────────────────────┤
│                         │
│  📷 Foto da peça:       │
│  [Tirar foto]           │
│                         │
│  Nome: [____________]   │
│  Ex: Alsina             │
│                         │
│  📄 Projeto (PDF/fotos):│
│  [Anexar arquivo]       │
│  ← pra ele ver como     │
│    construir utillaje   │
│    depois               │
│                         │
│  Meta total: [______]   │
│  Ex: 8000               │
│  ← não é por dia, é     │
│    o total do pedido    │
│                         │
│  Prazo: [__/__/____]    │
│  ← chefe de fábrica define   │
│    depois no dashboard  │
│                         │
│  Detalhes (opcional):   │
│  ┌───────────────────┐  │
│  |                   |  │
│  └───────────────────┘  │
│                         │
│  [CRIAR PEÇA]           │
│  ← cria e já vale,      │
│    sem aprovação        │
└─────────────────────────┘
```

**Regras:**
- Soldador cria com **foto + nome** (mínimo)
- **Projeto (PDF/fotos)** é opcional — pra referência futura de como construir utillaje
- **Meta total** é por peça (ex: 8000 Alsina no total, não por dia)
- **Prazo** pode ser definido depois pelo chefe de fábrica no dashboard
- **Autonomia total** — cria e já está disponível pra todos

---

### 2. Criar Utillaje

```
┌─────────────────────────┐
│  ➕ CRIAR UTILLAJE      │
├─────────────────────────┤
│                         │
│  Status:                │
│  ○ Criando (fabricando) │
│  ● Pronto               │
│                         │
│  📷 Foto do utillaje:   │
│  [Tirar foto]           │
│  (se status = pronto)   │
│                         │
│  Vincular à peça:       │
│  ┌───────────────────┐  │
│  │ Alsina            │  │
│  │ [Buscar peça...]  │  │
│  │ [+ Criar nova]    │  │
│  └───────────────────┘  │
│                         │
│  📄 Projeto (opcional): │
│  [Anexar PDF/fotos]     │
│                         │
│  [CRIAR UTILLAJE]       │
└─────────────────────────┘
```

**Regras:**
- **"Criando"** = soldador está fabricando o utillaje (sem foto ainda)
- **"Pronto"** = utillaje fabricado, tem foto
- Vinculado a **uma peça** (se não existir, cria na hora)
- **Projeto/PDF** opcional — referência de como construir
- Aparece no feed: "Soldador está criando utillaje pra Alsina"

---

### 3. Produzir Manual (solda sem máquina)

```
┌─────────────────────────┐
│  🔧 PRODUZIR MANUAL     │
├─────────────────────────┤
│                         │
│  Peça: [ALSINA ▼]       │
│  (da biblioteca)        │
│                         │
│  Quantidade: [__]       │
│                         │
│  Status:                │
│  ○ Boa                  │
│  ○ Ruim                 │
│                         │
│  📷 Foto (opcional):    │
│  [Tirar foto]           │
│                         │
│  [REGISTRAR]            │
│  ← sem timer, sem pressa│
└─────────────────────────┘
```

**Regras:**
- Escolhe peça da biblioteca (criada por ele ou outro soldador)
- Registra quantidade
- Marca qualidade: **Boa / Retrabalho / Ruim / Em dúvida**
- **Sem timer** — turno dele é mais livre
- Vai pra biblioteca compartilhada

---

### 4. Analisar Dúvidas (resolver "em dúvida")

```
┌─────────────────────────┐
│  🔍 ANALISAR — ALSINA   │
│  Operário: 0801 (Felipe)│
│  Mesa: 01               │
│  Hora: 10:23            │
├─────────────────────────┤
│                         │
│  Motivo marcado:        │
│  "Solda fria?"          │
│                         │
│  📷 [Foto do operário]  │
│                         │
│  Decisão:               │
│                         │
│  [✅ ESTÁ BOA]          │
│  [❌ ESTÁ RUIM]         │
│  [🔧 REPARADA]          │
│                         │
│  ← sem foto obrigatória │
│    confiamos na palavra │
└─────────────────────────┘
```

**Regras:**
- Operário marca "em dúvida" → vai pra fila do soldador
- Soldador vê foto + motivo + quem marcou + mesa + hora
- Decisão: **boa** / **ruim** / **reparada**
- **Sem foto obrigatória** — confiamos na palavra dele
- Se "reparada" → peça vai pras boas com badge "reparada"
- Feed mostra: "Marciel (soldador) marcou peça como BOA/RUIM/REPARADA"

---

### 5. Ver Biblioteca Compartilhada

```
┌─────────────────────────┐
│  📚 BIBLIOTECA          │
├─────────────────────────┤
│                         │
│  ALSINA                 │
│  ├─ Criada por: Marciel │
│  ├─ Data: 15/12/2026    │
│  ├─ Meta: 3.247/8000    │
│  ├─ Prazo: 15/01/2027   │
│  ├─ Utillajes: 2        │
│  └─ [Ver histórico]     │
│                         │
│  CONTENEDOR             │
│  ├─ Criada por: Léo     │
│  ├─ Meta: 89/500        │
│  └─ [Ver histórico]     │
│                         │
│  [+ Criar nova peça]    │
└─────────────────────────┘
```

**Histórico de cada peça:**
- Quem criou
- Quando
- Quantas foram feitas (total, máquina, manual)
- Por quem (lista de registros)
- Em qual mesa
- Qual robô
- Fotos

---

### 6. Ver Atividade Recente (feed em tempo real)

```
┌─────────────────────────┐
│  📋 ATIVIDADE RECENTE   │
├─────────────────────────┤
│                         │
│  ✅ Felipe registrou    │
│     BOA em CONTAINER    │
│     Mesa 01 · 10:23     │
│                         │
│  🔧 Marciel está criando│
│     utillaje pra ALSINA │
│     10:15               │
│                         │
│  ⚠️ Parada em MGM-2     │
│     (fio enrolou)       │
│     09:48               │
│                         │
│  👤 Léo entrou no turno │
│     09:15               │
│                         │
│  🔧 Utillaje quebrou    │
│     Mesa 03 · Léo       │
│     09:30               │
│                         │
└─────────────────────────┘
```

**Tudo que aparece no feed:**
- Registros de produção (boa/ruim)
- Entrada/saída de turno
- Paradas e ações
- Criação de peças
- Criação de utillajes ("criando" e "pronto")
- Análises de dúvidas
- Reparos

---

### 7. Ver Dashboards (igual Admin)

- Soldador vê **tudo que Admin vê**
- Produção por hora
- Status das mesas
- OEE
- Metas e prazos
- Relatórios

**Por quê?** Ele é braço direito do chefe de fábrica — precisa dos dados pra tomar decisões.

---

## Melhorias no App do Operário

### 1. Escolher Peça da Biblioteca

```
┌─────────────────────────┐
│  📚 ESCOLHER PEÇA       │
├─────────────────────────┤
│                         │
│  🔍 Buscar...           │
│                         │
│  ┌───────────────────┐  │
│  │ 📷 ALSINA         │  │
│  │ Meta: 3247/8000   │  │
│  │ [SELECIONAR]      │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ 📷 CONTENEDOR     │  │
│  │ Meta: 89/500      │  │
│  │ [SELECIONAR]      │  │
│  └───────────────────┘  │
│                         │
│  (todas as peças criadas)│
└─────────────────────────┘
```

**Regras:**
- Vê **todas as peças criadas** (não só as com utillaje pronto)
- Vê meta de progresso (3247/8000)
- Escolhe peça → escolhe mesa → produz

---

### 2. Mesa e Robô (automático)

| Mesa | Tipo | Robô |
|---|---|---|
| Mesa 1 | Fixa | Robô 1 |
| Mesa 2 | Fixa | Robô 1 |
| Mesa 3 | Giratória | Robô 2 |
| Mesa 4 | Giratória | Robô 2 |

**Regras:**
- Operário escolhe **mesa**
- Robô é **automático** pela mesa (não escolhe)
- Mesa 3,4 giram enquanto robô solda

---

### 3. Criar Ações

```
┌─────────────────────────┐
│  ⚠️ CRIAR AÇÃO          │
├─────────────────────────┤
│                         │
│  Tipo:                  │
│  ○ Máquina parada       │
│  ○ Consertando          │
│  ○ Utillaje quebrou     │
│  ○ Utillaje sujo        │
│  ○ Gato quebrou         │
│  ○ Outro                │
│                         │
│  Descrição:             │
│  ┌───────────────────┐  │
│  |                   |  │
│  └───────────────────┘  │
│                         │
│  [CRIAR AÇÃO]           │
└─────────────────────────┘
```

**O que acontece:**
- Ação vai pro feed em tempo real
- **Status do operário muda** automaticamente
  - Ex: "Consertando fio" → status = "consertando fio"
- Se utillaje quebrou → **avisa o soldador**
- Operário pode escolher: **"Pedir ajuda"** ou **"Consertar eu mesmo"**
- Peça **não fica indisponível** — tem mais de 1 utillaje, mas fica **marcado** que teve problema

---

### 4. Modo Estimativa (novo!)

```
┌─────────────────────────┐
│  ⏱ MODO ESTIMATIVA      │
├─────────────────────────┤
│                         │
│  Peça: [ALSINA ▼]       │
│                         │
│  [▶ COMEÇAR]            │
│                         │
│  ┌───────────────────┐  │
│  │ 1. Montar peça    │  │
│  │    [✓ Montada]    │  │
│  │                   │  │
│  │ 2. Start máquina  │  │
│  │    [✓ Soldando]   │  │
│  │    (timer roda)   │  │
│  │                   │  │
│  │ 3. Guardar peça   │  │
│  │    [✓ Guardada]   │  │
│  │                   │  │
│  │ [■ FINALIZAR]     │  │
│  └───────────────────┘  │
│                         │
│  Tempo total: 04:32     │
│                         │
│  → Estimativa:          │
│    8h turno - 1h almoço │
│    = 7h útil            │
│    = 420 min            │
│    420 / 4:32 = 92 peças│
│    por dia              │
│                         │
│  [SALVAR ESTIMATIVA]    │
└─────────────────────────┘
```

**Regras:**
- Funcionário clica "começar"
- Faz a peça normalmente, marcando etapas
- Timer continua rodando durante todo o processo
- Quando finaliza, sistema calcula:
  - Tempo total
  - Quantas cabem num turno (descontando almoço)
  - Sugestão de meta diária

---

## Sistema de Metas (corrigido)

| Aspecto | Correção |
|---|---|
| **Meta é por peça** | Cada peça tem sua própria meta (ex: Alsina 8000, Contenedor 500) |
| **Meta é TOTAL** | Não é por dia — é o total do pedido/projeto |
| **Prazo** | chefe de fábrica define no dashboard (ex: "caminhão leva 85 contenedores segunda — temos que chegar na meta até lá") |
| **Alerta de prazo** | Quando chega perto do prazo, avisa todos |
| **Progresso** | "Alsina: 3.247/8000 (40%) — faltam 4.753 — velocidade atual: 450/dia — faltam ~11 dias" |

---

## Feed de Atividade (tudo que aparece)

| Evento | Exemplo |
|---|---|
| Registro de produção | "Felipe registrou BOA em CONTAINER · Mesa 01 · 10:23" |
| Entrada no turno | "Léo entrou no turno · 10:15" |
| Parada | "Parada em MGM-2 (fio enrolou) · 09:48" |
| Ação | "Léo está consertando fio · 09:50" |
| Utillaje quebrou | "Utillaje quebrou · Mesa 03 · Léo · 09:30" |
| Criando utillaje | "Marciel está criando utillaje pra ALSINA · 10:15" |
| Utillaje pronto | "Utillaje pra ALSINA ficou pronto · 11:30" |
| Análise de dúvida | "Marciel marcou peça como BOA · 10:45" |
| Reparo | "Marciel reparou peça de Felipe · 11:00" |
| Peça criada | "Marciel criou peça ALSINA · 09:00" |

---

## Resumo de Permissões

| Ação | Soldador | Operário | chefe de fábrica |
|---|---|---|---|
| Criar peça | ✅ | ❌ | ✅ |
| Criar utillaje | ✅ | ❌ | ✅ |
| Produzir manual | ✅ | ❌ | ❌ |
| Produzir na máquina | ❌ | ✅ | ❌ |
| Analisar dúvida | ✅ | ❌ | ✅ |
| Reparar | ✅ | ✅ | ✅ |
| Criar ação | ✅ | ✅ | ✅ |
| Ver biblioteca | ✅ | ✅ | ✅ |
| Ver dashboards | ✅ (tudo) | ❌ | ✅ |
| Definir prazo | ❌ | ❌ | ✅ |
| Ver feed atividade | ✅ | ✅ | ✅ |

---

## Schema adicional (novas tabelas)

```sql
-- Modelo oficial: fabricable_pieces (12-FLUXO-ETAPAS.md)
-- O soldador cria peças — cadastro colaborativo (decisão owner aprovada)
-- Campos específicos do soldador (project_path, target_quantity, deadline)
-- são armazenados em notes JSONB ou via ALTER TABLE

-- Utillajes (ferramentas/moldes do soldador)
CREATE TABLE utillajes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL,
  photo_path TEXT,
  project_path TEXT,
  status TEXT CHECK (status IN ('criando', 'pronto', 'quebrado')),
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);

-- Produção: manual (robot_id NULL) ou robotizada
-- Modelo oficial: piece_productions (12-FLUXO-ETAPAS.md)
-- sync_id: idempotência offline — gerado no dispositivo
-- quality: boa | retrabalho | ruim | em_duvida (decisão owner 2026-12-24)
CREATE TABLE piece_productions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  sync_id UUID NOT NULL UNIQUE,
  piece_id UUID NOT NULL,
  operator_id UUID NOT NULL REFERENCES profiles(id),
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  produced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  quality VARCHAR(20) CHECK (quality IN ('boa','retrabalho','ruim','em_duvida')),
  photo_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(factory_id, id),
  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);

-- Análises de dúvida (complementar à classificação em_duvida)
CREATE TABLE doubt_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  production_id UUID NOT NULL,
  analyst_id UUID NOT NULL REFERENCES profiles(id),
  decision TEXT CHECK (decision IN ('boa', 'ruim', 'reparada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (factory_id, production_id)
    REFERENCES piece_productions(factory_id, id)
);

-- Ações (máquina parada, consertando, etc)
CREATE TABLE actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID UNIQUE NOT NULL,
  operator_id UUID NOT NULL REFERENCES profiles(id),
  factory_id UUID NOT NULL REFERENCES factories(id),
  type TEXT NOT NULL,
  description TEXT,
  table_id UUID REFERENCES cells(id),
  status TEXT DEFAULT 'active',
  resolved_by UUID REFERENCES profiles(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Estimativas de tempo
CREATE TABLE time_estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  piece_id UUID NOT NULL,
  operator_id UUID NOT NULL REFERENCES profiles(id),
  factory_id UUID NOT NULL REFERENCES factories(id),
  estimated_seconds INTEGER NOT NULL,
  actual_seconds INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);
```

---

*Próximo passo: owner aprova → atualizar docs dependentes (PRD, FEATURES, API, SCHEMA)*
