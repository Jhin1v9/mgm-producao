# 09-DETECCAO-ANOMALIA.md — Detecção de Parada Inusual por Tempo de Ciclo

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-23
> **Brainstorm owner:** 2026-12-23 (refinamento da lógica)

---

## O que é

O sistema aprende o **tempo padrão de ciclo** de cada peça a partir das primeiras produções. Quando o tempo desde a última peça excede **3× o tempo máximo válido** (`T_limite = T_máximo_válido × 3`), o sistema detecta uma **parada sem explicação** e exige que o operário justifique — registrando quem respondeu, quando respondeu e quanto tempo levou pra voltar a produzir.

> **Referência oficial:** ver `docs/02-experience/FLUXO-ANOMALIA.md` para a definição completa da regra de detecção.

---

## Lógica do owner (refinada)

```
┌─────────────────────────────────────────────────────────────────┐
│  EXEMPLO PRÁTICO — ALSINA                                      │
│                                                                 │
│  Peças produzidas: 10                                          │
│  Tempos de ciclo: 2, 3, 4, 2, 5, 3, 2, 4, 3, 2 min           │
│  Tempo padrão aprendido: 2-5 minutos (faixa normal)            │
│                                                                 │
│  Última peça: 14:32                                            │
│  Agora: 14:47 (15 min depois)                                  │
│                                                                 │
│  T_máximo_válido = 5 min                                       │
│  T_limite = 5 × 3 = 15 min                                     │
│  Agora: 14:47 = 15 min desde última peça                       │
│                                                                 │
│  15 min > T_limite (15 min)?  NÃO — igual, não dispara         │
│                                                                 │
│  Agora: 14:48 = 16 min desde última peça                       │
│  16 min > T_limite (15 min)?  SIM                              │
│  → PARADA SEM EXPLICAÇÃO DETECTADA                            │
│                                                                 │
│  Sistema: "Máquina parada há mais de 15 minutos.              │
│           Aconteceu alguma coisa?"                            │
│                                                                 │
│  Operário escolhe:                                             │
│  - "Gen quebrou" → registra motivo                           │
│  - "Esqueci de marcar" → corrige, volta ao normal            │
│  - "Parada intencional" → explica                            │
│                                                                 │
│  Tudo registrado: quem respondeu, quando, quanto tempo       │
│  até voltar a produzir.                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Dois Contadores

| Contador | O que mede |
|---|---|
| **Contador individual da peça** | Tempo real de cada peça, do início até a conclusão |
| **Contador geral de referência** | Aprende com os tempos das peças concluídas e atualiza continuamente |

```
Contador individual:  04:32  (esta peça)
Contador geral:       05:18  (referência atual)
Comparação:           Dentro do esperado ✅
```

### Referência oficial — máximo histórico válido

O sistema usa o **maior tempo de ciclo válido já registrado** como referência para detecção:

```
T_máximo_válido = max(T_1, T_2, ..., T_n)  -- apenas ciclos válidos e aprovados
```

**Chave contextual (uniformizada com FLUXO-ANOMALIA.md):**
- Fábrica
- Robô  
- Peça
- Versão do programa
- Configuração do processo

**Regra de ouro:** a referência só é atualizada por peça concluída em condições normais. Não atualiza por avaria, paragem intencional, falta de material, intervenção de manutenção ou ciclo incompleto.

> **Nota:** Mediana móvel e percentis são **métricas estatísticas independentes** para análise. Elas **NUNCA** determinam o limite de anomalia. O limite usa **exclusivamente** o máximo histórico válido.

---

## Como funciona

### 1. Aprendizado do tempo padrão

Após as **primeiras 10 peças** de cada combinação (fábrica + robô + peça + versão do programa + configuração do processo), o sistema estabelece a referência:

```typescript
// Após 10 ciclos registrados
// Ciclos como OBJETOS coerentes
interface Ciclo {
  tempo: number        // minutos
  isValido: boolean    // false = avaria, parada intencional, falta material
  isAprovado: boolean  // true = validado por humano (Chefe/Owner)
}

const ciclos: Ciclo[] = [
  { tempo: 2, isValido: true, isAprovado: true },
  { tempo: 3, isValido: true, isAprovado: true },
  { tempo: 4, isValido: true, isAprovado: true },
  { tempo: 5, isValido: true, isAprovado: true },  // ← máximo válido
  { tempo: 3, isValido: true, isAprovado: true },
  { tempo: 2, isValido: true, isAprovado: true },
]

// SEM removerOutliers — ciclo válido NUNCA é excluído por ser extremo
const ciclosHistoricosValidos = ciclos.filter(c => c.isValido && c.isAprovado)

// Tratar array vazio (sem ciclos válidos ainda)
const T_maximo_valido = ciclosHistoricosValidos.length > 0
  ? Math.max(...ciclosHistoricosValidos.map(c => c.tempo))
  : null  // Sem referência — não detectar anomalia até ter ciclos válidos

// Fórmula do limite (decisão owner aprovada)
const T_limite = T_maximo_valido !== null ? T_maximo_valido * 3 : null

// Anomalia: tempo individual > limite (estritamente maior)
const isAnomalia = (tempoIndividual: number) => 
  T_limite !== null && tempoIndividual > T_limite
```

> **Nota:** Ciclos com avaria, parada intencional, falta de material ou intervenção de manutenção são **excluídos** da referência. Ciclos válidos **nunca** são removidos por critérios estatísticos (outliers).

### 2. Detecção de parada sem explicação

A cada 30 segundos, o sistema verifica:

```
┌─────────────────────────────────────────────────────────────┐
│  Mesa 01 · ALSINA · Léo                                    │
│                                                             │
│  Última peça registrada: 14:32                             │
│  Agora: 14:53                                               │
│  Tempo sem produzir: 21 minutos                            │
│                                                             │
│  T_máximo_válido: 5 minutos                                 │
│  T_limite = 5 × 3 = 15 minutos                             │
│                                                             │
│  21 min > 15 min → ⚠️ PARADA SEM EXPLICAÇÃO               │
└─────────────────────────────────────────────────────────────┘
```

### 3. Fluxo de resposta do operário

Quando detectado, o **próprio app do operário** exibe um painel:

```
┌─────────────────────────┐
│  ⚠️ MÁQUINA PARADA      │
├─────────────────────────┤
│                         │
│  Mesa 01 · ALSINA       │
│                         │
│  Parada há: 21 minutos  │
│  Tempo normal: 2-5 min  │
│                         │
│  Aconteceu alguma       │
│  coisa?                 │
│                         │
│  ┌───────────────────┐  │
│  │ 🔧 Gen quebrou    │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📦 Material acab. │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 🔄 Troca de peça  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ ⏸ Parada intenc.  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ 📝 Outro          │  │
│  └───────────────────┘  │
│                         │
│  Detalhes (opcional):    │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  [CONFIRMAR]            │
│                         │
└─────────────────────────┘
```

### 4. O que é registrado

| Campo | Exemplo | Automático? |
|---|---|---|
| `operator_id` | Léo (0801) | ✅ |
| `table_id` | Mesa 01 | ✅ |
| `piece_id` | ALSINA | ✅ |
| `last_piece_at` | 14:32 | ✅ |
| `detected_at` | 14:53 | ✅ |
| `elapsed_minutes` | 21 | ✅ |
| `responded_at` | 14:55 | ✅ (quando operário confirma) |
| `response_time_minutes` | 2 | ✅ (calculado) |
| `reason` | gen_broken | ✅ (escolha do operário) |
| `details` | "Gen da posição 3 quebrou, troquei" | 👤 (opcional) |
| `resumed_at` | 15:10 | ✅ (quando volta a produzir) |
| `total_downtime_minutes` | 38 | ✅ (14:32 → 15:10) |

### 5. Notificações simultâneas

Quando a parada é detectada (antes do operário responder):

| Quem | O que recebe |
|---|---|
| **Operário** | Painel no app: "Máquina parada há X min. Aconteceu alguma coisa?" |
| **Chefe de Fábrica** | Push: "Mesa 01 · ALSINA · parada há 15+ min sem explicação" |
| **Owner** | Push: "Mesa 01 · ALSINA · Léo · parada anômala detectada" |

Quando o operário responde:

| Quem | O que recebe |
|---|---|
| **Chefe de Fábrica** | Feed: "Léo respondeu: Gen quebrou · Mesa 01 · 14:55" |
| **Owner** | Feed: "Parada explicada · Mesa 01 · motivo: gen quebrou" |

Quando volta a produzir:

| Quem | O que recebe |
|---|---|
| **Chefe de Fábrica** | Feed: "Mesa 01 voltou a produzir · downtime total: 38 min" |
| **Owner** | Feed: "Parada resolvida · Mesa 01 · 38 min total" |

---

## Painel do Supervisor (Chefe + Owner)

```
┌─────────────────────────────────────────────────────────┐
│  ⚠️ PARADAS SEM EXPLICAÇÃO — HOJE                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🔴 Mesa 01 · ALSINA · Léo          [AGUARDANDO]      │
│     Detectada: 14:53 (21 min sem peça)                  │
│     Tempo normal: 2-5 min                               │
│     [VER DETALHES] [LIGAR PRO OPERÁRIO]               │
│                                                         │
│  🟡 Mesa 03 · CONTENEDOR · Carlos     [RESPONDIDA]      │
│     Detectada: 13:15                                    │
│     Resposta: 13:18 (3 min) — "Material acabando"       │
│     Voltou: 13:35 (downtime total: 20 min)              │
│                                                         │
│  ✅ Mesa 02 · PORTON · Felipe       [RESOLVIDA]         │
│     Detectada: 11:02                                    │
│     Resposta: 11:05 (3 min) — "Gen quebrou"             │
│     Voltou: 11:22 (downtime total: 20 min)              │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│  Resumo do dia: 3 paradas anômalas detectadas           │
│  Tempo médio de resposta: 3 min                         │
│  Tempo médio de downtime: 26 min                        │
│  Motivo mais comum: Gen quebrou (2x)                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Schema do banco

```sql
-- Configuração de anomalia por peça
CREATE TABLE piece_anomaly_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL REFERENCES pieces(id),

  min_ciclos_aprendizado INTEGER NOT NULL DEFAULT 10,  -- ciclos pra aprender
  -- tolerância REMOVIDA: limite é proporcional (T_máximo_válido × 3)
  percentil_inferior DECIMAL(3,1) NOT NULL DEFAULT 10.0, -- percentil 10
  percentil_superior DECIMAL(3,1) NOT NULL DEFAULT 90.0, -- percentil 90

  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id)
);

-- Registro de paradas anômalas
CREATE TABLE anomaly_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Contexto
  table_id UUID REFERENCES cells(id),
  table_name VARCHAR(50),
  piece_id UUID REFERENCES pieces(id),
  piece_name VARCHAR(100),
  operator_id UUID REFERENCES profiles(id),
  operator_matricula VARCHAR(10),

  -- Detecção
  last_piece_at TIMESTAMPTZ NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  elapsed_minutes INTEGER NOT NULL,
  -- Métricas informativas (NÃO determinam detecção)
  normal_range_min DECIMAL(5,2),            -- percentil 10, informativo
  normal_range_max DECIMAL(5,2),            -- percentil 90, informativo

  -- Limite de anomalia — calculado: T_máximo_válido × 3
  -- Ex: T_máximo_válido = 5 min → threshold = 15 min
  t_maximo_valido DECIMAL(5,2) NOT NULL,     -- maior tempo válido registrado
  threshold_minutes DECIMAL(7,2) GENERATED ALWAYS AS (t_maximo_valido * 3) STORED,

  -- Resposta do operário
  status VARCHAR(20) NOT NULL DEFAULT 'waiting_response' 
    CHECK (status IN ('waiting_response', 'responded', 'resumed', 'false_positive')),
  responded_at TIMESTAMPTZ,
  response_time_minutes INTEGER,              -- responded_at - detected_at
  reason VARCHAR(50),                          -- 'gen_broken', 'material_low', 'piece_change', 'intentional', 'other'
  details TEXT,

  -- Retomada
  resumed_at TIMESTAMPTZ,
  total_downtime_minutes INTEGER,             -- resumed_at - last_piece_at

  -- Métricas
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE anomaly_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "op_own_alerts" ON anomaly_alerts
  FOR SELECT USING (auth.uid() = operator_id);

CREATE POLICY "admin_all" ON anomaly_alerts
  FOR ALL USING (
    get_user_role() IN ('OWNER','CHEFE_FABRICA','SUPERVISOR')
    AND factory_id = get_user_factory()
  );

-- Índices
CREATE INDEX idx_anomaly_status ON anomaly_alerts(status, factory_id);
CREATE INDEX idx_anomaly_detected ON anomaly_alerts(detected_at DESC);
CREATE INDEX idx_anomaly_table ON anomaly_alerts(table_id, detected_at DESC);
```

---

## Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| **T_máximo_válido** | Maior tempo de ciclo válido | **Determina T_limite** |
| ~~Tempo padrão de ciclo~~ | ~~Percentil 10-90~~ | **REMOVIDO** — não determina limite |
| Mediana móvel (últimos 10) | Mediana dos tempos recentes | Análise estatística apenas |
| Percentis (10, 90) | Faixa de tempo típica | Análise estatística apenas |
| Tempo médio de resposta | responded_at - detected_at | Agilidade do operário |
| Tempo médio de downtime | resumed_at - last_piece_at | Impacto real |
| Motivos mais comuns | Count group by reason | Padrões de problema |
| Paradas por dia | Count por data | Frequência |
| Falsos positivos | Count where status = 'false_positive' | Ajustar sensibilidade |
| Peças com mais anomalias | Count group by piece_id | Problemas estruturais |

---

## Integração com Modo Rolê Mantimento

Quando o operário responde **"Gen quebrou"** ou **"Material acabando"**:

```
1. Sistema registra a resposta
2. PERGUNTA: "Quer chamar o mantimento?"
3. Se sim → cria solicitação de mantimento automática
4. Mantimento recebe na fila
5. Fluxo normal de aceite/resolução
```

Ou seja: a detecção de anomalia **alimenta o modo mantimento** quando o problema é técnico.

---

## Configuração

| Parâmetro | Default | Descrição |
|---|---|---|
| `min_ciclos_aprendizado` | 10 | Peças pra aprender o tempo padrão |
| ~~`tolerancia_minutos`~~ | — | **REMOVIDO** — usar `T_máximo_válido × 3` |
| `percentil_inferior` | 10 | Percentil inferior da faixa normal |
| `percentil_superior` | 90 | Percentil superior da faixa normal |
| `check_interval_seconds` | 30 | Intervalo de verificação |

---

## Decisões pendentes

| # | Decisão | Padrão proposto |
|---|---|---|
| 1 | Mínimo de peças pra aprender | 10 |
| 2 | ~~Tolerância fixa~~ | **REMOVIDO** — proporcional |
| 3 | Intervalo de verificação | 30 segundos |
| 4 | Pode desativar por peça? | Sim (peças com ciclo muito variável) |
| 5 | Escalação automática? | Se não responder em 5 min, notifica Chefe de novo |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*

---

## Regra oficial de detecção

> **Fórmula (decisão owner aprovada):** `T_limite = T_máximo_válido × 3`
>
> - `T_máximo_válido`: maior tempo de ciclo válido (sem avarias/paradas)
> - Referência: **máximo histórico válido** (não mediana)
> - **NÃO usar tolerância fixa** — o limite é proporcional: `T_máximo_válido × 3`

| Peça | T_máximo | T_limite (×3) |
|---|---|---|
| Rápida (2 min) | 2 min | 6 min |
| Média (5 min) | 5 min | 15 min |
| Lenta (10 min) | 10 min | 30 min |

---

*Ver `FLUXO-ANOMALIA.md` para detalhes completos.*
