# 11-FALTA-MATERIAL.md — Controle de Falta de Materiais com Identificação Visual

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-23
> **Brainstorm owner:** 2026-12-23

---

## O que é

Módulo pra controlar **falta de materiais** com **identificação visual**. Quando o operário para a máquina por falta de material, o app guia ele pra identificar **exatamente qual componente** acabou — com foto, nome, peça completa e posição.

---

## O problema que resolve

Não basta registrar "acabou ferro". Precisa identificar **qual componente** específico:

| Errado | Certo |
|---|---|
| "Acabou ferro" | "Ferro com furo superior — Container — Lateral esquerda" |
| "Falta peça" | "Chapa dobrada 45° — Suporte A — Base inferior" |

Cada componente tem sua própria **fotografia de referência** e **identificação única**.

---

## Dois cadastros relacionados, mas independentes

### Peça completa

O produto final que a fábrica entrega.

| Campo | Exemplo |
|---|---|
| Nome | Container |
| Foto | [foto da peça montada] |
| Meta | 8000 unidades |
| Prazo | 15/01/2027 |

### Componente da peça

Cada parte que compõe a peça completa.

| Campo | Exemplo |
|---|---|
| Nome | Ferro com furo superior |
| Peça completa | Container |
| Posição | Lateral esquerda |
| Foto | [foto do componente isolado] |
| Código interno | (opcional) |

**Uma peça completa pode ter vários componentes.** Cada um com sua própria foto e identificação.

---

## Fluxo completo

```
┌─────────────────────────────────────────────────────────────────┐
│  1. OPERADOR PARA A MÁQUINA                                    │
│     "Robô Parado" → Motivo: "Falta de material"                │
│     ↓                                                          │
│  2. APP PERGUNTA: QUAL MATERIAL ACABOU?                         │
│     ┌─────────────────────────────────────────────────────┐  │
│     │  • Selecionar material já cadastrado                │  │
│     │  • Cadastrar novo material                         │  │
│     │  • Tirar foto pra identificação                    │  │
│     └─────────────────────────────────────────────────────┘  │
│     ↓                                                          │
│  3. SE NOVO MATERIAL → CADASTRO VISUAL                         │
│     Foto + nome + peça completa + posição                      │
│     ↓                                                          │
│  4. NOTIFICAÇÃO AUTOMÁTICA                                     │
│     OWNER + Chefe de Fábrica recebem:                          │
│     - Robô e mesa de origem                                    │
│     - Peça completa correspondente                             │
│     - Componente específico em falta                           │
│     - Fotografia de referência                                 │
│     - Operador responsável                                     │
│     - Data e hora                                              │
│     ↓                                                          │
│  5. BIBLIOTECA VISUAL CRESCE                                   │
│     Próxima vez que faltar o mesmo material:                   │
│     → só selecionar, não precisa cadastrar de novo            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tela do operário — passo a passo

### Passo 1: Robô parado

```
┌─────────────────────────┐
│  🔴 ROBÔ PARADO         │
├─────────────────────────┤
│                         │
│  Mesa 01 · Robô 1       │
│  Operador: 0801         │
│                         │
│  Motivo:                │
│                         │
│  ● Material acabou      │
│  ○ Avaria               │
│  ○ Troca de peça        │
│  ○ Parada intencional   │
│  ○ Outro                │
│                         │
│  [CONFIRMAR]            │
│                         │
└─────────────────────────┘
```

### Passo 2: Qual material acabou?

```
┌─────────────────────────┐
│  📦 MATERIAL EM FALTA   │
├─────────────────────────┤
│                         │
│  Peça: Container        │
│                         │
│  ┌───────────────────┐  │
│  │ 🔍 Buscar...      │  │
│  └───────────────────┘  │
│                         │
│  Já cadastrados:        │
│                         │
│  ┌───────────────────┐  │
│  │ 📷 Ferro c/ furo  │  │
│  │    superior       │  │
│  │    Lat. esquerda  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Chapa dobrada  │  │
│  │    45°            │  │
│  │    Base inferior  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📷 Tubo redondo   │  │
│  │    20mm           │  │
│  │    Coluna direita │  │
│  └───────────────────┘  │
│                         │
│  ── ou ──               │
│                         │
│  [➕ CADASTRAR NOVO]    │
│  [📷 TIRAR FOTO]        │
│                         │
└─────────────────────────┘
```

### Passo 3: Cadastrar novo material

```
┌─────────────────────────┐
│  ➕ NOVO MATERIAL       │
├─────────────────────────┤
│                         │
│  📷 [Tirar foto]        │
│     ou                  │
│     [Escolher da galeria]│
│                         │
│  Nome do componente:    │
│  ┌───────────────────┐  │
│  │ Ferro com furo    │  │
│  │ superior          │  │
│  └───────────────────┘  │
│                         │
│  Peça completa:         │
│  ┌───────────────────┐  │
│  │ Container ▼       │  │
│  └───────────────────┘  │
│                         │
│  Posição na peça:       │
│  ┌───────────────────┐  │
│  │ Lateral esquerda ▼│  │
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

### Passo 4: Confirmação

```
┌─────────────────────────┐
│  ✅ MATERIAL REGISTRADO │
├─────────────────────────┤
│                         │
│  📷 Ferro com furo      │
│     superior            │
│                         │
│  Peça: Container        │
│  Posição: Lat. esquerda │
│  Robô: Robô 1           │
│  Mesa: Mesa 01          │
│  Operador: 0801         │
│  Horário: 14:32         │
│                         │
│  ✅ OWNER notificado     │
│  ✅ Chefe notificado      │
│                         │
│  [OK]                   │
│                         │
└─────────────────────────┘
```

---

## Notificação pro OWNER e Chefe de Fábrica

```
┌─────────────────────────────────────────────────────────┐
│  📦 FALTA DE MATERIAL                                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────┐                                            │
│  │  📷     │  Ferro com furo superior                   │
│  │  [foto] │  Container · Lateral esquerda              │
│  └─────────┘                                            │
│                                                         │
│  Robô: Robô 1 · Mesa 01                                │
│  Operador: 0801 (Léo)                                  │
│  Horário: 14:32                                         │
│                                                         │
│  [VER FOTO AMPLIADA] [VER HISTÓRICO]                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Biblioteca visual de materiais

```
┌─────────────────────────────────────────────────────────┐
│  📚 BIBLIOTECA DE MATERIAIS — CONTAINER                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │   📷     │ │   📷     │ │   📷     │               │
│  │  [foto]  │ │  [foto]  │ │  [foto]  │               │
│  │          │ │          │ │          │               │
│  │ Ferro c/ │ │ Chapa    │ │ Tubo     │               │
│  │ furo     │ │ dobrada  │ │ redondo  │               │
│  │ superior │ │ 45°      │ │ 20mm     │               │
│  │          │ │          │ │          │               │
│  │ Lat.     │ │ Base     │ │ Coluna   │               │
│  │ esquerda │ │ inferior │ │ direita  │               │
│  │          │ │          │ │          │               │
│  │ Faltou   │ │ Faltou   │ │ Nunca    │               │
│  │ 3x       │ │ 1x       │ │ faltou   │               │
│  └──────────┘ └──────────┘ └──────────┘               │
│                                                         │
│  [➕ ADICIONAR COMPONENTE]                             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

Cada card mostra:
- Foto do componente
- Nome
- Posição na peça
- Quantas vezes já faltou

---

## Schema do banco

```sql
-- Peça completa (já existe, mas vincular componentes)
-- pieces: id, factory_id, name, photo_url, meta, prazo, ...

-- Componentes da peça
CREATE TABLE piece_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL REFERENCES pieces(id),

  -- Identificação
  name VARCHAR(100) NOT NULL,           -- "Ferro com furo superior"
  position VARCHAR(100),                -- "Lateral esquerda"
  internal_code VARCHAR(50),            -- código interno (opcional)

  -- Visual
  photo_url TEXT NOT NULL,              -- foto de referência do componente

  -- Metadados
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id, name, position)
);

COMMENT ON TABLE piece_components IS 'Componentes de cada peça completa — biblioteca visual de materiais';

-- Registro de falta de material
CREATE TABLE material_shortages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Contexto
  robot_id UUID REFERENCES robots(id),
  table_id UUID REFERENCES cells(id),
  piece_id UUID NOT NULL REFERENCES pieces(id),
  component_id UUID NOT NULL REFERENCES piece_components(id),
  operator_id UUID NOT NULL REFERENCES profiles(id),

  -- Registro
  shortage_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  photo_url TEXT,                       -- foto do momento (opcional, diferente da referência)
  notes TEXT,                           -- observações do operador

  -- Resolução
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES profiles(id),
  resolution_notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE material_shortages IS 'Registros de falta de material — vincula componente, peça, robô e operador';

-- RLS
ALTER TABLE piece_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_shortages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "components_select" ON piece_components
  FOR SELECT USING (factory_id = get_user_factory());

CREATE POLICY "components_admin" ON piece_components
  FOR ALL USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA')
    AND factory_id = get_user_factory()
  );

CREATE POLICY "shortages_insert" ON material_shortages
  FOR INSERT WITH CHECK (
    auth.uid() = operator_id
    AND factory_id = get_user_factory()
  );

CREATE POLICY "shortages_select" ON material_shortages
  FOR SELECT USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA','SUPERVISOR')
    AND factory_id = get_user_factory()
  );

-- Índices
CREATE INDEX idx_components_piece ON piece_components(piece_id, factory_id);
CREATE INDEX idx_shortages_component ON material_shortages(component_id, shortage_at DESC);
CREATE INDEX idx_shortages_date ON material_shortages(shortage_at DESC);
```

---

## Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| Componente que mais falta | Count group by component_id | Priorizar estoque |
| Peça com mais faltas | Count group by piece_id | Identificar problemas de supply |
| Tempo médio de resolução | resolved_at - shortage_at | Agilidade da reposição |
| Faltas por dia/semana/mês | Count por período | Padrões |
| Fornecedor mais problemático | (futuro, com campo supplier) | Gestão de fornecedores |

---

## Decisões pendentes

| # | Decisão | Pergunta |
|---|---|---|
| 1 | Identificação na fábrica | Pelo nome, posição no container, ou código interno? |
| 2 | Quem cadastra componentes | Só Chefe/OWNER ou operador também pode? |
| 3 | Foto obrigatória | Sempre ou opcional? |
| 4 | Código interno | Existe? É usado? |
| 5 | Estoque mínimo | Quer controlar quantidade mínima por componente? |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
