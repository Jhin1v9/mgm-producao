# 09-PROGRAM-INTELLIGENCE.md — Program Intelligence: Editor FANUC + Identificação de Pontos

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-22
> **Fonte:** Brainstorm owner via ChatGPT (3 mensagens completas)

---

## Visão geral

O OWNER constrói uma **camada de inteligência técnica** por cima dos programas FANUC originais. O programa original fica preservado; as anotações do OWNER adicionam contexto estruturado que a Luna usa pra interpretar o programa sem adivinhar.

```
FANUC (programa original)
    ↓ importação
TASUKETE PROGRAM REPOSITORY (versões, instruções)
    ↓ anotação
OWNER PROGRAM EDITOR (identificações, comentários, fotos)
    ↓ interpretação
LUNA PROGRAM INTELLIGENCE (contexto técnico completo)
```

---

## 1. Identidade permanente de cada início de arco

### Regra fundamental

| Aspecto | Decisão |
|---|---|
| **Identificador** | Nome semântico permanente (ex: "pezinho esquerdo") — NUNCA só número de linha |
| **O que muda** | Número da linha (adição de loop, pause, limpeza, call program) |
| **O que NUNCA muda** | Identidade do weld start depois de pronto |
| **Proteção** | App sincroniza com robô — se programa mudar, app detecta e exige revisão |
| **Regra de ouro** | Identidade sobrevive a mudanças de linha, NÃO a mudanças semânticas da instrução |

### Exemplo prático

```
Programa PECA_A · Versão 1.0

ARC START 001                    ARC START 002
Linha 52                         Linha 68
PEZINHO ESQUERDO                 JUNÇÃO LATERAL ESQUERDA
[Foto de referência OWNER]       [Foto de referência OWNER]

[Adiciona 3 linhas de loop/pause]
→ Linhas viram 55 e 71
→ Identidades NÃO mudam
→ App continua válido
```

### Se mudar semanticamente

| Situação | Ação do TASUKETE |
|---|---|
| Adição de loop/pause/limpeza/call program | ✅ Anotações continuam válidas |
| Arc Start removido, substituído ou deslocado | 🔴 Sinaliza pra revisão do OWNER |
| Correspondência duvidosa | 🔴 Exige validação do OWNER |

---

## 2. Editor: VS Code + Teach Pendant virtual

### Interface

```
┌─────────────────────────────────────────────────────────┐
│  TASUKETE · PROGRAM INTELLIGENCE                        │
│  OWNER · ROBÔ 01 / PECA_A / PROGRAM EDITOR             │
├─────────────────────────────────────────────────────────┤
│  Programa importado · Versão 1.0                        │
│                                                         │
│  001: J P1 100% FINE                                    │
│  002: L P2 500mm/sec FINE                               │
│  003: Arc Start[3]  ←── selecionado                     │
│  004: L P3 300mm/sec CNT50                              │
│  005: Arc End[5]                                        │
│  006: J P4 100% FINE                                    │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  LINHA 003 · ARC START 3                                │
│                                                         │
│  Identificação técnica                                  │
│  ├─ Tipo: Início de soldadura                           │
│  ├─ Localização: Pezinho esquerdo                      │
│  ├─ Descrição: Região inferior esquerda, união do      │
│  │   apoio com a estrutura                              │
│  └─ Foto de referência: [ver/anexar]                    │
│                                                         │
│  [Identificar] [Comentar] [Fotografar] [Marcar]        │
└─────────────────────────────────────────────────────────┘
```

### Duas zonas principais

**A. Visualização do programa**
- Linhas numeradas com sintaxe FANUC destacada
- Navegação por Arc Start, Arc End, movimentos, posições
- Pesquisa de instruções
- Instruções identificadas visualmente

**B. Inteligência técnica do OWNER**

Ações ao selecionar linha:
- Identificar início/fim de soldadura
- Associar localização da peça
- Identificar movimento
- Associar schedule
- Escrever comentário técnico
- Marcar ponto de interesse
- Criar observação pra Luna
- Editor de texto livre (estilo VS Code)

---

## 3. Dois níveis de informação (estruturado + livre)

### Nível 1 — Anotação estruturada

O sistema sabe EXATAMENTE o que está identificado:

```yaml
OWNER_ANNOTATION:
  id: ann_0003
  tipo: WELD_START
  peca: PECA_A
  programa: PECA_A
  versao: "1.0"
  instrucao: "Arc Start[3]"
  localizacao: PEZINHO_ESQUERDO
  linha_na_versao: 3
  descricao: "Início de soldadura do apoio inferior esquerdo"
  foto_referencia: "pezinho_esquerdo_v1.jpg"
  autor: OWNER
  data: 2026-12-22
```

### Nível 2 — Comentário livre

```
Este ponto corresponde à união do pezinho esquerdo com a 
estrutura inferior. Observar excesso de material na zona exterior.
```

A Luna recebe AMBOS os níveis — sabe que é weld start, conhece a localização, e ainda tem a explicação técnica do OWNER.

---

## 4. Catálogos separados

| Elemento | Organização | Exemplo |
|---|---|---|
| **Problemas** | Biblioteca global, compartilhada | "Solda escorrendo" |
| **Localizações** | Biblioteca individual de cada peça | "Pezinho esquerdo", "Orelha superior" |
| **Instruções FANUC** | Pertencem ao programa e versão | "Arc Start[3], linha 42" |
| **Identificações OWNER** | Associadas a instruções e peça | "Pezinho esquerdo" → ARC_START_001 |

### Exemplo

| Peça | Localizações |
|---|---|
| Peça A | Pezinho esquerdo, pezinho direito, orelhas |
| Peça B | 4 suportes laterais (sem pezinhos) |
| Peça C | Estrutura completamente diferente |

Todas usam o problema global "Solda escorrendo", mas cada uma tem suas localizações.

---

## 5. Fotografias: separação fundamental

### Dois tipos, finalidades diferentes

| Tipo | Quem tira | Pra quê | Onde aparece |
|---|---|---|---|
| **Fotografia técnica** | OWNER | Documentar/identificar ponto de solda | Editor de programas (referência interna) |
| **Fotografia de ocorrência** | Operário | Evidência de defeito/retrabalho | Notificação pro time técnico |

### Regra de ouro

> **O operador NUNCA precisa abrir a fotografia técnica do OWNER.**

---

## 6. Fluxo do operário (registro em poucos cliques)

```
┌─────────────────────────────────────────┐
│  REGISTRAR RETRABALHO                   │
│                                         │
│  1. Qual foi o problema?                │
│     [Solda escorrendo ▼]               │
│                                         │
│  2. Onde aconteceu?                     │
│     [Pezinho esquerdo] [Pezinho direito]│
│     [Outro...]                          │
│                                         │
│  3. Fotografia da ocorrência            │
│     [📷 Fotografar defeito]             │
│                                         │
│  [REGISTRAR RETRABALHO]                 │
└─────────────────────────────────────────┘
```

### Regras do fluxo

| Aspecto | Decisão |
|---|---|
| **Fotografia de ocorrência** | Opcional ou obrigatória conforme política do tipo de problema |
| **Não pode** | Exigir foto em todos os registos se prejudicar ritmo |
| **Cliques** | Mínimo possível — selecionar problema + localização + [foto] + registrar |

### Para onde vai a ocorrência

| Destinatário | Notificação |
|---|---|
| Supervisor | ✅ Notificado |
| Soldador | ✅ Notificado |
| Chefe de Soldadura | ✅ Notificado |
| OWNER | ✅ Acesso ao registo |
| Luna | ✅ Acesso pra análise de padrões |

**Preservado:** foto, problema, localização, peça, programa, robô, sessão, autor, horário — tudo associado à mesma ocorrência.

---

## 7. O que o operador NÃO precisa fazer

| ❌ Não exigir do operário |
|---|
| Analisar fotografias de referência |
| Conhecer instruções FANUC |
| Identificar linhas de programa |
| Interpretar schedules |
| Diagnosticar tecnicamente a causa |
| Procurar informação em menus complexos |

> **O operário comunica o que observou e onde aconteceu. A equipa técnica investiga.**

---

## 8. Arquitetura do módulo

```
OWNER PROGRAM INTELLIGENCE
├─ Program Repository
│   └─ Importação e gestão de programas FANUC
├─ Virtual Teach Pendant
│   └─ Visualização técnica de programas e instruções
├─ OWNER Annotation Studio
│   └─ Edição livre, identificação estruturada, comentários
└─ Luna Program Reader
    └─ Interpretação de programas + anotações técnicas
```

### Conexão FANUC

- Começa com **leitura e importação controladas**
- Editor virtual **NÃO comanda o robô**
- É ferramenta de **interpretação e anotação técnica**

---

## 9. Cinco regras obrigatórias

| # | Regra |
|---|---|
| 1 | **Programa original preservado** — anotações nunca alteram código FANUC |
| 2 | **Versionamento** — se programa mudar no robô, TASUKETE identifica nova versão e verifica anotações |
| 3 | **Identificação estável** — não depender só de número de linha |
| 4 | **Anotações explícitas** — Luna distingue identificação técnica de comentário informal |
| 5 | **Histórico completo** — todas as alterações registadas (autor, data, versão) |

---

## 10. Fotografias múltiplas por ponto

| Tipo | Obrigatória? | Descrição |
|---|---|---|
| **Fotografia principal** | ✅ Sim | Identificação inicial do ponto |
| **Fotografias adicionais** | Opcional | Diferentes ângulos |
| **Imagem geral da peça** | Opcional | Com indicação da região |
| **Imagem aproximada** | Opcional | Close da união/soldadura |

Assim o operário pode consultar referência visual antes de selecionar o local do defeito.

---

## 11. Como a Luna usa isso

### Quando recebe um retrabalho

```
Ocorrência de qualidade
├─ Peça: PECA_A
├─ Problema: Solda escorrendo
├─ Localização: Pezinho esquerdo
├─ Programa: PECA_A
└─ Robô: 01

    ↓ Luna consulta Program Intelligence

Correspondência técnica
├─ Status: IDENTIFICADA
├─ Identificador: ARC_START_001
├─ Linha atual: 55
├─ Instrução: Arc Start[3]
└─ Referência visual: [foto do OWNER]

    ↓ Luna analisa

Cruzamento de dados
├─ Ocorrências anteriores nessa região
├─ Schedule de produção
├─ Parâmetros disponíveis
├─ Feedback da fonte
└─ Histórico de retrabalho na região
```

---

## 12. Separação de responsabilidades

| Quem | O que faz |
|---|---|
| **Operário** | Identifica o defeito (problema + localização) |
| **Soldador + Chefe de Soldadura** | Acompanham a ocorrência |
| **OWNER** | Constrói o mapa técnico (editor de programas) |
| **Luna** | Cruza informações pra encontrar padrões e possíveis causas |

---

## Schema de dados (proposta)

```sql
-- Programas FANUC importados
CREATE TABLE fanuc_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  name TEXT NOT NULL,                -- 'PECA_A'
  robot_id TEXT NOT NULL,            -- 'ROBOT_01'
  version TEXT NOT NULL,             -- '1.0'
  imported_at TIMESTAMPTZ DEFAULT now(),
  imported_by UUID REFERENCES operators(id),
  content TEXT NOT NULL,             -- programa original completo
  content_hash TEXT NOT NULL,        -- hash pra detectar mudanças
  is_active BOOLEAN DEFAULT true
);

-- Instruções identificadas
CREATE TABLE fanuc_instructions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES fanuc_programs(id),
  line_number INT NOT NULL,          -- linha na versão atual
  instruction_type TEXT NOT NULL,      -- 'ARC_START', 'ARC_END', 'MOVE_J', 'MOVE_L'
  instruction_text TEXT NOT NULL,      -- 'Arc Start[3]'
  semantic_id TEXT,                    -- identificador permanente (ex: 'ARC_START_001')
  UNIQUE(program_id, semantic_id)
);

-- Anotações do OWNER (nível estruturado)
CREATE TABLE owner_annotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instruction_id UUID REFERENCES fanuc_instructions(id),
  annotation_type TEXT NOT NULL,       -- 'WELD_START', 'WELD_END', 'MOVEMENT', 'SCHEDULE'
  location_name TEXT,                  -- 'Pezinho esquerdo'
  description TEXT,                    -- descrição técnica
  photo_url TEXT,                      -- foto de referência
  free_text TEXT,                      -- comentário livre
  created_by UUID REFERENCES operators(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Fotos adicionais por anotação
CREATE TABLE annotation_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  annotation_id UUID REFERENCES owner_annotations(id),
  photo_url TEXT NOT NULL,
  photo_type TEXT NOT NULL,            -- 'MAIN', 'ANGLE', 'GENERAL', 'CLOSEUP'
  uploaded_by UUID REFERENCES operators(id),
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

-- Sincronização de versões
CREATE TABLE program_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES fanuc_programs(id),
  old_version TEXT,
  new_version TEXT,
  changed_lines INT,                   -- quantas linhas mudaram
  semantic_changes BOOLEAN,            -- houve mudança semântica?
  annotations_affected INT,            -- quantas anotações precisam revisão
  synced_at TIMESTAMPTZ DEFAULT now(),
  synced_by UUID REFERENCES operators(id)
);
```

---

## Resumo executivo

| Aspecto | Decisão |
|---|---|
| **Identidade de arcos** | Nome semântico permanente, não número de linha |
| **Editor** | VS Code + Teach Pendant virtual (visualização + anotação) |
| **Fotos técnicas** | OWNER, referência interna, operário nunca vê |
| **Fotos de ocorrência** | Operário, vai pro time técnico |
| **Fluxo operário** | Mínimo de cliques, zero inspeção visual |
| **Luna** | Cruza ocorrências + identificações OWNER + histórico |
| **FANUC** | Leitura/importação primeiro, sem controle do robô |
| **Regra de ouro** | Identidade sobrevive a linhas, não a mudanças semânticas |
