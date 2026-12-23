# 09-DETECCAO-ANOMALIA.md — Detecção de Parada Inusual por Tempo de Ciclo

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-23
> **Brainstorm owner:** 2026-12-23

---

## O que é

O sistema aprende o **tempo médio de ciclo** de cada peça automaticamente. Quando o tempo desde a última peça produzida passa do esperado, dispara um alerta de **parada inusual** — sem ninguém apertar botão nenhum.

---

## Como funciona

### 1. Coleta de tempos de ciclo

Cada vez que uma peça é registrada (`+1 BOA`), o sistema calcula:

```
tempo_ciclo = timestamp_atual - timestamp_ultima_peca
```

Exemplo de dados coletados:

| Peça | Tempo de ciclo |
|---|---|
| ALSINA #1 | 2 min |
| ALSINA #2 | 23 min |
| ALSINA #3 | 44 min |
| ALSINA #4 | 52 min |
| ALSINA #5 | 63 min |
| ALSINA #6 | 3 min |

### 2. Cálculo da média móvel

O sistema usa **média móvel adaptativa** — não uma média fixa:

```typescript
// Janela deslizante dos últimos N ciclos (padrão: 10)
const ciclosRecentes = [2, 23, 44, 52, 63, 3, ...]  // últimos 10

// Remove outliers (ciclos muito fora do padrão)
const ciclosFiltrados = removeOutliers(ciclosRecentes)

// Média móvel
const mediaCiclo = calcularMedia(ciclosFiltrados)  // ex: 8 min

// Desvio padrão
const desvioPadrao = calcularDesvio(ciclosFiltrados)  // ex: 3 min

// Limiar de alerta = média + 2 desvios (ou mínimo configurado)
const limiarAlerta = Math.max(
  mediaCiclo + 2 * desvioPadrao,   // estatístico
  mediaCiclo * 2,                   // nunca menos que 2x a média
  minimoAbsoluto                    // nunca menos que X min (config)
)
```

### 3. Detecção de anomalia

```
┌─────────────────────────────────────────────────────────────┐
│  Última peça: 14:32                                        │
│  Agora: 14:53                                              │
│  Tempo sem produzir: 21 minutos                            │
│                                                            │
│  Média móvel da peça ALSINA: 8 min                        │
│  Limiar de alerta: 16 min (média × 2)                     │
│                                                            │
│  21 min > 16 min → ⚠️ PARADA INUSUAL DETECTADA            │
└─────────────────────────────────────────────────────────────┘
```

### 4. Níveis de alerta

| Nível | Condição | Cor | Ação |
|---|---|---|---|
| **ATENÇÃO** | 2x média | Amarelo | Notifica operário: "Tá tudo bem aí?" |
| **ALERTA** | 3x média | Laranja | Notifica operário + mostra no Supervisor |
| **CRÍTICO** | 4x média ou 30+ min | Vermelho | Notifica Chefe de Fábrica + Supervisor |

---

## Configuração por peça

Cada peça pode ter sua configuração:

| Config | Default | Descrição |
|---|---|---|
| `min_ciclos` | 5 | Mínimo de ciclos pra começar a detectar |
| `multiplicador_alerta` | 2 | Vezes a média pra ATENÇÃO |
| `multiplicador_critico` | 4 | Vezes a média pra CRÍTICO |
| `minimo_absoluto` | 10 min | Nunca alerta antes disso |
| `ignorar_parada_manual` | true | Se operário parou a mesa, não alerta |

---

## Fluxo completo

```
┌─────────────────────────────────────────────────────────────────┐
│  1. OPERÁRIO REGISTRA PEÇA                                     │
│     "+1 BOA" → timestamp salvo                                 │
│     ↓                                                          │
│  2. SISTEMA CALCULA TEMPO DE CICLO                             │
│     tempo = agora - última peça                                │
│     ↓                                                          │
│  3. ATUALIZA MÉDIA MÓVEL                                       │
│     adiciona à janela dos últimos 10 ciclos                    │
│     recalcula média e desvio                                   │
│     ↓                                                          │
│  4. MONITORAÇÃO CONTÍNUA (a cada 30s)                          │
│     tempo_sem_produzir = agora - última peça                   │
│     ↓                                                          │
│  5. DETECTA ANOMALIA                                           │
│     se tempo_sem_produzir > limiar                             │
│     ↓                                                          │
│  6. DISPARA ALERTA                                             │
│     ATENÇÃO → push pro operário                               │
│     ALERTA → push operário + feed Supervisor                  │
│     CRÍTICO → push Chefe de Fábrica + Supervisor              │
│     ↓                                                          │
│  7. RESOLUÇÃO                                                  │
│     operário registra peça → alerta cancelado                 │
│     ou operário marca "Parada intencional" → alerta cancelado │
│     ou tempo expira → escala pro Chefe                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Telas

### Operário — Alerta ATENÇÃO

```
┌─────────────────────────┐
│  ⚠️ TÁ TUDO BEM?        │
├─────────────────────────┤
│                         │
│  Mesa 01 · ALSINA       │
│                         │
│  Última peça: 14:32     │
│  Agora: 14:53           │
│  Sem produzir: 21 min   │
│                         │
│  Média normal: 8 min    │
│                         │
│  [✅ TÔ PRODUZINDO]     │
│  [🆘 PRECISO DE AJUDA]  │
│  [⏸ PARADA INTENCIONAL] │
│                         │
└─────────────────────────┘
```

### Operário — Alerta CRÍTICO

```
┌─────────────────────────┐
│  🔴 PARADA LONGA        │
├─────────────────────────┤
│                         │
│  Mesa 01 · ALSINA       │
│                         │
│  Sem produzir: 35 min   │
│  Média normal: 8 min    │
│                         │
│  Chefe de Fábrica       │
│  foi notificado.        │
│                         │
│  [✅ VOLTEI A PRODUZIR] │
│  [🆘 PRECISO DE AJUDA]  │
│                         │
└─────────────────────────┘
```

### Supervisor — Feed de anomalias

```
┌─────────────────────────────────────────────────────────┐
│  ⚠️ PARADAS INUSUAIS                                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  🔴 Mesa 01 · ALSINA · Léo                             │
│     35 min sem produzir (média: 8 min)                   │
│     Desde: 14:32                                       │
│     [VER] [MARCAR RESOLVIDO]                           │
│                                                         │
│  🟡 Mesa 03 · CONTENEDOR · Carlos                        │
│     18 min sem produzir (média: 6 min)                   │
│     Desde: 14:15                                       │
│     [VER] [MARCAR RESOLVIDO]                           │
│                                                         │
│  ✅ Mesa 02 · PORTON · Felipe                           │
│     Resolvido às 14:20 (era 14:05 — 15 min)             │
│     Motivo: Troca de utillaje                          │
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

  min_ciclos INTEGER NOT NULL DEFAULT 5,
  multiplicador_alerta DECIMAL(3,1) NOT NULL DEFAULT 2.0,
  multiplicador_critico DECIMAL(3,1) NOT NULL DEFAULT 4.0,
  minimo_absoluto_minutes INTEGER NOT NULL DEFAULT 10,
  ignorar_parada_manual BOOLEAN NOT NULL DEFAULT true,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(factory_id, piece_id)
);

-- Alertas de anomalia disparados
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
  level VARCHAR(20) NOT NULL CHECK (level IN ('attention','alert','critical')),
  last_piece_at TIMESTAMPTZ NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  elapsed_minutes INTEGER NOT NULL,
  average_minutes DECIMAL(5,2) NOT NULL,
  threshold_minutes DECIMAL(5,2) NOT NULL,

  -- Resolução
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','resolved','escalated','false_positive')),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES profiles(id),
  resolution_type VARCHAR(50),  -- 'resumed_production', 'intentional_stop', 'help_requested', 'manual_override'
  resolution_notes TEXT,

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
```

---

## Métricas derivadas

| Métrica | Cálculo | Uso |
|---|---|---|
| Tempo médio de ciclo por peça | Média móvel dos últimos N ciclos | Baseline pra detecção |
| Tempo médio de ciclo por operário | Média por operário | Comparar eficiência |
| Tempo médio de ciclo por mesa | Média por mesa | Identificar gargalos |
| Nº de anomalias por dia | Count de alerts | Detectar padrões |
| Tempo médio de resolução | resolved_at - detected_at | Medir agilidade |
| Falsos positivos | Count where resolution_type = 'false_positive' | Ajustar sensibilidade |

---

## Integração com Modo Rolê Mantimento

Quando um alerta CRÍTICO dispara:

```
1. Sistema detecta: 30+ min sem produzir
2. Dispara alerta CRÍTICO pro operário
3. Se operário não responde em 5 min:
   → Cria solicitação de mantimento AUTOMÁTICA
   → Notifica Chefe de Fábrica
   → Mantimento recebe na fila
```

Ou seja: a detecção de anomalia pode **acionar o mantimento sozinha** quando ninguém responde.

---

## Decisões pendentes

| # | Decisão | Opções |
|---|---|---|
| 1 | Janela de média móvel | 5, 10, ou 20 ciclos? |
| 2 | Mínimo de ciclos antes de detectar | 3, 5, ou 10? |
| 3 | Multiplicador de alerta | 2x, 2.5x, ou 3x a média? |
| 4 | Tempo de escalação | 5, 10, ou 15 min sem resposta? |
| 5 | Pode desativar por peça? | Algumas peças têm ciclo muito variável |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
