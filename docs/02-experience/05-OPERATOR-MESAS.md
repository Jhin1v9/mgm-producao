# 05-OPERATOR-MESAS.md — Interface por Mesa (Multi-Produção)

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-21
> **Decisão do owner:** Opção B (mesas fixas) escolhida em 2026-12-21

---

## Contexto

Operários da MGM trabalham em **2 mesas simultaneamente** (ex: Alsina numa, Contenedor na outra). Precisam registrar produção de ambas sem trocar de tela toda hora.

## Decisão: Mesas Fixas (Opção B)

Cada operário seleciona suas mesas no início do turno. Cada mesa vira um "slot" fixo na tela com timer independente.

---

## Fluxo de uso

### 1. Seleção de mesas (início do turno)

```
┌─────────────────────────┐
│  SELECIONE SUAS MESAS   │
├─────────────────────────┤
│                         │
│  ☑ MESA 01              │
│  ☑ MESA 02              │
│  ☐ MESA 03              │
│  ☐ MESA 04              │
│                         │
│  [CONFIRMAR]            │
│                         │
│  (pode mudar depois)    │
└─────────────────────────┘
```

### 2. Tela principal (produção ativa)

```
┌─────────────────────────┐
│ 👤 0801 · Manhã · ONLINE │
├─────────────────────────┤
│                         │
│  ┌─ MESA 01 ─────────┐   │
│  │ ALSINA            │   │
│  │ ⏱ 23:45          │   │
│  │ Hoje: 15 boas     │   │
│  │      2 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]  [+1 RUIM]│  │
│  │ [⏸ PARAR]        │   │
│  │ [🔄 TROCAR PEÇA] │   │
│  └───────────────────┘   │
│                         │
│  ┌─ MESA 02 ─────────┐   │
│  │ CONTENEDOR        │   │
│  │ ⏱ 08:12          │   │
│  │ Hoje: 7 boas      │   │
│  │      0 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]  [+1 RUIM]│  │
│  │ [⏸ PARAR]        │   │
│  │ [🔄 TROCAR PEÇA] │   │
│  └───────────────────┘   │
│                         │
│  ⏳ 2 pendentes de sync   │
└─────────────────────────┘
```

---

## Registro de peça BOA

**Ação:** tocar no botão verde `[+1 BOA]`

**Comportamento:**
1. Contador incrementa imediatamente (feedback visual + som opcional)
2. Registro vai pra fila de sync (offline-first)
3. **Sem foto, sem texto** — só contagem
4. Badge atualiza: "Hoje: 16 boas"

**Implementação:**

```ts
async function registerGoodPiece(tableId: string) {
  const syncId = crypto.randomUUID()

  await db.productions.add({
    syncId,
    tableId,
    type: 'good',
    timestamp: new Date().toISOString(),
    synced: false
  })

  await db.syncQueue.add({
    syncId,
    type: 'good_piece',
    payload: { tableId },
    retryCount: 0,
    createdAt: Date.now()
  })

  // Feedback visual
  showToast('+1 peça boa ✅')
  playSound('success')
  hapticFeedback()

  await syncEngine.processQueue()
}
```

---

## Registro de peça RUIM

**Ação:** tocar no botão vermelho `[+1 RUIM]`

**Comportamento:**
1. Abre modal de feedback (obrigatório)
2. **Foto obrigatória** (da peça defeituosa)
3. **Texto obrigatório** (descrição do problema)
4. **Motivo obrigatório** (selecionado de lista inteligente)
5. Só confirma depois dos 3 preenchidos

### Modal de peça ruim

```
┌─────────────────────────┐
│  ⚠️ PEÇA RUIM — MESA 01 │
├─────────────────────────┤
│                         │
│  📷 [FOTO OBRIGATÓRIA]  │
│  [Tirar foto]           │
│                         │
│  📝 Descrição:          │
│  ┌───────────────────┐  │
│  |                   |  │
│  └───────────────────┘  │
│                         │
│  🏷️ Motivo:             │
│  ┌───────────────────┐  │
│  │ 🔥 Solda fria     │  │  ← atalho inteligente
│  │ 💧 Porosidad      │  │  ← atalho inteligente
│  │ [Buscar motivo...]│  │  ← campo de busca
│  └───────────────────┘  │
│                         │
│  [CANCELAR]  [CONFIRMAR]│
└─────────────────────────┘
```

---

## Memória Inteligente de Problemas

O sistema **aprende** quais peças mais dão determinado problema e sugere atalhos.

### Como funciona

```sql
-- View: problemas mais comuns por tipo de peça
CREATE VIEW v_common_problems AS
SELECT 
  p.piece_type,           -- 'ALSINA', 'CONTENEDOR'...
  pr.reason_code,
  dr.label,
  COUNT(*) as occurrences,
  ROW_NUMBER() OVER (PARTITION BY p.piece_type ORDER BY COUNT(*) DESC) as rank
FROM production_defects pd
JOIN productions p ON p.id = pd.production_id
JOIN problem_reasons pr ON pr.id = pd.reason_id
JOIN downtime_reasons dr ON dr.id = pr.reason_id
GROUP BY p.piece_type, pr.reason_code, dr.label;

-- Resultado exemplo:
-- piece_type | reason_code | label          | occurrences | rank
-- ALSINA     | SOLD_FRIA   | Solda fria     | 45          | 1
-- ALSINA     | POROSIDAD   | Porosidad      | 32          | 2
-- CONTENEDOR | DEFORMACION | Deformación    | 28          | 1
```

### Atalhos inteligentes

Quando operário abre modal de peça ruim:

```ts
async function getSmartShortcuts(pieceType: string) {
  // Busca top 3 problemas dessa peça (últimos 30 dias)
  const { data } = await supabase
    .from('v_common_problems')
    .select('reason_code, label, occurrences')
    .eq('piece_type', pieceType)
    .lte('rank', 3)
    .order('occurrences', { ascending: false })

  return data  // [{reason_code: 'SOLD_FRIA', label: 'Solda fria', occurrences: 45}, ...]
}
```

**UI:** os 2-3 motivos mais comuns aparecem como botões grandes no topo. O resto fica atrás do campo de busca.

---

## Busca de motivos

Campo de busca com **foto do problema** (não só texto):

```
┌─────────────────────────┐
│  🔍 Buscar motivo...     │
├─────────────────────────┤
│                         │
│  [foto] Solda fria      │
│  [foto] Porosidad       │
│  [foto] Salpicadura     │
│  [foto] Deformación     │
│  [foto] Falta de penetr.│
│  [foto] Oxidación       │
│  [foto] Otras           │
│                         │
│  (scroll com fotos)     │
└─────────────────────────┘
```

Cada motivo tem uma **foto de exemplo** cadastrada no Admin. Isso ajuda o operário (que pode não saber o nome técnico do defeito) a identificar visualmente.

---

## Notificação em tempo real pro Admin/Supervisor

Quando operário registra peça ruim:

```ts
// Edge Function: register-defect
async function registerDefect(defect: DefectInput) {
  // 1. Grava defeito
  const { data } = await supabase
    .from('production_defects')
    .insert(defect)
    .select()
    .single()

  // 2. Dispara Realtime (Admin escuta esse canal)
  await supabase.channel('defects').send({
    type: 'broadcast',
    event: 'new_defect',
    payload: {
      defectId: data.id,
      tableId: defect.tableId,
      pieceType: defect.pieceType,
      reason: defect.reason,
      photoUrl: data.photo_url,
      operatorId: defect.operatorId,
      timestamp: new Date().toISOString()
    }
  })

  // 3. (Fase 2) Push notification pro Supervisor
  // await sendPushNotification(supervisorId, 'Nova peça ruim registrada')

  return data
}
```

### No Admin: painel de defeitos em tempo real

```
┌─────────────────────────────────────────┐
│  ⚠️ DEFEITOS HOJE (tempo real)          │
├─────────────────────────────────────────┤
│                                         │
│  🟡 14:32 · MESA 01 · ALSINA            │
│     Solda fria — Operário 0801          │
│     [Ver foto] [Analisar]               │
│                                         │
│  🟡 14:15 · MESA 02 · CONTENEDOR       │
│     Porosidad — Operário 0802          │
│     [Ver foto] [Analisar]               │
│                                         │
│  (atualiza automaticamente)             │
└─────────────────────────────────────────┘
```

---

## Novos papéis (FASE 2 — documentar, não implementar)

> **Nota do owner (2026-12-21):** "Quero criar outros níveis de permissão... login para soldador (manual, sem máquinas), chefe de soldadura e supervisor. Cada um vê coisas diferentes. O do soldador é futuramente — por enquanto nem adicionei isso nos documentos. Apenas supervisor e chefe de soldadura."

### Papéis planejados

| Papel | Descrição | Permissões (fase 2) |
|---|---|---|
| **SOLDADOR** | Solda manual, sem máquina FANUC | Futuro — registrar produção manual sem vínculo de mesa/célula |
| **CHEFE_SOLDADURA** | Líder de equipe, nível médio | Ver produção da equipe, aprovar/rejeitar defeitos, não vê OEE global |
| **SUPERVISOR** | Gerente de turno, nível alto | Ver tudo do turno, analisar defeitos em tempo real, relatórios |

### Hierarquia de permissões (fase 2)

```
OWNER (dono)
  └── SUPERVISOR (gerente de turno)
        └── CHEFE_SOLDADURA (líder de equipe)
              └── OPERARIO (trabalhador)
              └── SOLDADOR (solda manual — futuro)
```

**Status:** ⏳ Fase 2 — não implementar na v1. Documentado aqui pra referência futura.

---

## Schema adicional necessário

### Tabela: production_defects

```sql
CREATE TABLE production_defects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_id UUID UNIQUE NOT NULL,
  production_id UUID REFERENCES productions(id),
  table_id UUID REFERENCES tables(id),
  operator_id UUID REFERENCES operators(id),
  factory_id UUID REFERENCES factories(id),

  -- Peça
  piece_type TEXT NOT NULL,           -- 'ALSINA', 'CONTENEDOR'...

  -- Defeito
  reason_code TEXT NOT NULL,          -- 'SOLD_FRIA', 'POROSIDAD'...
  description TEXT NOT NULL,          -- texto obrigatório do operário
  photo_path TEXT NOT NULL,           -- foto obrigatória

  -- Análise (Admin/Supervisor)
  analyzed_by UUID REFERENCES profiles(id),
  analyzed_at TIMESTAMPTZ,
  analysis_notes TEXT,
  is_valid_defect BOOLEAN,            -- true = defeito real, false = falso positivo

  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices
CREATE INDEX idx_defects_factory_date ON production_defects(factory_id, created_at DESC);
CREATE INDEX idx_defects_unanalyzed ON production_defects(factory_id) WHERE analyzed_at IS NULL;
```

### Tabela: tables (mesas)

```sql
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  name TEXT NOT NULL,                 -- 'MESA 01', 'MESA 02'
  code TEXT NOT NULL UNIQUE,          -- 'MESA-01'
  cell_id UUID REFERENCES cells(id),  -- opcional: mesa vinculada a célula
  is_active BOOLEAN DEFAULT true
);
```

### Tabela: problem_reasons (motivos com foto)

```sql
CREATE TABLE problem_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  code TEXT NOT NULL,                 -- 'SOLD_FRIA', 'POROSIDAD'
  label TEXT NOT NULL,                -- 'Solda fria', 'Porosidad'
  description TEXT,                   -- explicação técnica
  example_photo_path TEXT,            -- foto de exemplo do defeito
  is_active BOOLEAN DEFAULT true,
  sort_order INT DEFAULT 0,

  UNIQUE(factory_id, code)
);
```

---

## Atualizações necessárias em outros docs

| Doc | O que mudar |
|---|---|
| `01-PRODUCT-REQUIREMENTS.md` | Adicionar FR-OP-011 (multi-mesa), FR-OP-012 (peça boa/ruim), FR-OP-013 (memória inteligente) |
| `02-OPERATOR-PWA.md` | Substituir tela T3/T5 por interface de mesas |
| `04-BACKEND-ARCHITECTURE.md` | Adicionar tabelas `tables`, `production_defects`, `problem_reasons` |
| `05-API-CONTRACTS.md` | Adicionar POST /register-defect, GET /smart-shortcuts |
| `03-USER-ROLES-PERMISSIONS.md` | Adicionar SOLDADOR, CHEFE_SOLDADURA, SUPERVISOR (fase 2) |
| `04-USER-FLOWS.md` | Adicionar fluxo de seleção de mesas e registro de defeito |

---

*Próximo passo: owner aprova este design → atualizar docs dependentes.*
