# 08-MANTIMENTO.md — Modo Rolê Mantimento

> **Status:** ⚠️ HISTÓRICO — NÃO IMPLEMENTAR
> **Última atualização:** 2026-12-25
> **Brainstorm owner:** 2026-12-23
>
> **Documento substituído (decisão owner 2026-12-25).** Não implementar este draft:
> - Reposição de material → `11-FALTA-MATERIAL.md`
> - Assistência técnica + Biblioteca de Problemas → `13-ASSISTENCIA-TECNICA.md`
>
> Conteúdo preservado como referência histórica — não apagar.

---

## O que é o Modo Rolê Mantimento

Papel operacional pra quem fica responsável pelo **mantimento** (manutenção) da fábrica. Quando qualquer máquina para, qualquer problema acontece, o operário aciona o mantimento. A pessoa do mantimento recebe a solicitação, aceita, resolve, e tudo fica registrado com timestamps completos.

---

## Quem é o Mantimento

| Aspecto | Detalhe |
|---|---|
| **Quem** | Funcionário designado pro rolê de mantimento (pode ser fixo ou rodízio) |
| **Papel** | MANTIMENTO — papel operacional no sistema |
| **Autoridade** | Não comanda produção — resolve problemas técnicos |
| **App** | Operator (mesmo app do operário, com view diferente) ou app separado (decisão pendente) |
| **Turno** | Pode ser por turno ou plantão (decisão pendente) |

---

## Fluxo completo

```
┌─────────────────────────────────────────────────────────────────┐
│  1. OPERÁRIO ACIONA                                          │
│     "Máquina parou" ou "Preciso de ajuda"                      │
│     ↓                                                          │
│  2. TELINHA DE SOLICITAÇÃO                                     │
│     Preenche: o que aconteceu, qual sessão/mesa                │
│     ↓                                                          │
│  3. ENVIO AUTOMÁTICO                                          │
│     Vai direto pro Mantimento + notifica Chefe de Fábrica       │
│     ↓                                                          │
│  4. MANTIMENTO RECEBE                                          │
│     Vê solicitação com detalhes, aceita ou recusa              │
│     ↓                                                          │
│  5. MANTIMENTO RESOLVE                                         │
│     Marca como resolvido, pode adicionar nota                  │
│     ↓                                                          │
│  6. REGISTRO COMPLETO                                          │
│     Timestamps: pedido → aceite → resolvido                    │
│     Visível no Supervisor (dashboard + histórico)               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1. Como o operário aciona

### Opção A: Botão "MÁQUINA PARADA" (dedicado)

Na tela de produção, junto dos botões de peça:

```
┌─ MESA 01 ─────────┐
│ ALSINA            │
│ ⏱ 23:45          │
│ Hoje: 15 boas     │
│                   │
│ [+1 BOA] [+1 RUIM]│
│ [⏸ PARAR]        │
│ [🔧 MÁQUINA PARADA]│  ← NOVO — vermelho, destaque
│ [🔄 TROCAR PEÇA] │
└───────────────────┘
```

**Comportamento:** tocou → abre tela de solicitação direto com motivo pré-selecionado "Máquina parada"

### Opção B: Botão "PEDIR AJUDA" (genérico)

```
┌─ MESA 01 ─────────┐
│ ALSINA            │
│                   │
│ [+1 BOA] [+1 RUIM]│
│ [🆘 PEDIR AJUDA]  │  ← NOVO — âmbar, genérico
│ [🔄 TROCAR PEÇA] │
└───────────────────┘
```

**Comportamento:** tocou → abre tela de solicitação com campo de motivo livre

### Decisão do owner

| Opção | Prós | Contras |
|---|---|---|
| **A — dois botões** | Mais rápido pra máquina parada (caso mais comum), menos toques | Ocupa mais espaço na tela |
| **B — um botão só** | Tela mais limpa, um fluxo só | Mais toques pra máquina parada (o caso mais urgente) |
| **A+B — "Pedir Ajuda" com opções** | Um botão que abre escolha rápida: "Máquina parada" / "Material acabando" / "Outro" | Meio-termo |

**Recomendação:** Opção A+B — botão "PEDIR AJUDA" que abre tela com opções pré-definidas + campo livre.

---

## 2. Tela de solicitação (operário)

```
┌─────────────────────────┐
│  🆘 PEDIR AJUDA         │
├─────────────────────────┤
│                         │
│  O que aconteceu?       │
│                         │
│  ┌───────────────────┐  │
│  │ ● Máquina parada  │  │  ← pré-selecionado se veio do botão dedicado
│  │ ○ Material acab.  │  │
│  │ ○ Qualidade duv.  │  │
│  │ ○ Outro           │  │
│  └───────────────────┘  │
│                         │
│  Detalhes (opcional):   │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  📍 Sessão: MESA 01     │  ← automático (onde o operário tá)
│  👤 Operário: 0801      │  ← automático
│  ⏱ Desde: 14:32        │  ← automático (timer da mesa)
│                         │
│  [ENVIAR]               │
│  [CANCELAR]             │
│                         │
└─────────────────────────┘
```

**Campos automáticos (sem digitar):**
- Sessão/mesa — pega do contexto atual do operário
- Operário — pega do login
- Horário — pega do timestamp atual
- Peça em produção — pega da mesa ativa

**Campos do operário:**
- Tipo de problema (selecionar da lista)
- Detalhes (opcional, texto livre)
- Foto (opcional — se quiser mostrar o problema)

---

## 3. Tela do Mantimento (recebimento)

O Mantimento vê as solicitações em tempo real:

```
┌─────────────────────────┐
│  🔧 MANTIMENTO          │
│  ● 2 solicitações novas │
├─────────────────────────┤
│                         │
│  ┌───────────────────┐  │
│  │ 🔴 NOVA — 05:12   │  │
│  │                   │  │
│  │ Máquina parada    │  │
│  │ Mesa 01 · ALSINA  │  │
│  │ Operário: 0801    │  │
│  │                   │  │
│  │ [ACEITAR] [IGNORAR]│ │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ 🟡 EM ANDAMENTO   │  │
│  │                   │  │
│  │ Material acabando │  │
│  │ Mesa 03 · CONTEN. │  │
│  │ Operário: 0802    │  │
│  │ Aceito às: 04:58  │  │
│  │                   │  │
│  │ [RESOLVER]        │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ ✅ RESOLVIDO      │  │
│  │                   │  │
│  │ Qualidade duvid.  │  │
│  │ Mesa 02 · PORTON  │  │
│  │ 04:12 → 04:20     │  │
│  │ (8 min)           │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

### Estados da solicitação

| Estado | Cor | Significado |
|---|---|---|
| **NOVA** | Vermelho pulsante | Chegou agora, ninguém aceitou |
| **ACEITA** | Âmbar | Mantimento aceitou, indo resolver |
| **RESOLVIDA** | Verde | Problema resolvido |
| **IGNORADA** | Cinza | Mantimento ignorou (precisa motivo) |

---

## 4. Ação do Mantimento

### Aceitar solicitação

```
┌─────────────────────────┐
│  🔧 ACEITAR?            │
├─────────────────────────┤
│                         │
│  Máquina parada         │
│  Mesa 01 · ALSINA       │
│  Operário: 0801         │
│  Solicitado: 05:12      │
│                         │
│  [CONFIRMAR ACEITE]     │
│  [VOLTAR]               │
│                         │
└─────────────────────────┘
```

Ao confirmar:
- Timestamp de aceite registrado
- Operário recebe notificação: "Mantimento a caminho"
- Chefe de Fábrica vê no feed: "Mantimento aceitou solicitação Mesa 01"

### Resolver

```
┌─────────────────────────┐
│  ✅ RESOLVER            │
├─────────────────────────┤
│                         │
│  Máquina parada         │
│  Mesa 01 · ALSINA       │
│                         │
│  Solução aplicada:      │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  [CONFIRMAR RESOLVIDO]  │
│  [CANCELAR]             │
│                         │
└─────────────────────────┘
```

Ao confirmar:
- Timestamp de resolução registrado
- Tempo total calculado (solicitado → resolvido)
- Operário recebe notificação: "Problema resolvido"
- Mesa volta ao estado normal (se estava parada)

---

## 5. Timestamps obrigatórios

Toda solicitação registra:

| Timestamp | Quando | Quem registra |
|---|---|---|
| `solicitado_at` | Momento do envio | Automático |
| `aceito_at` | Mantimento confirma aceite | Automático |
| `resolvido_at` | Mantimento confirma resolvido | Automático |
| `tempo_total` | `resolvido_at - solicitado_at` | Calculado |
| `tempo_aceite` | `aceito_at - solicitado_at` | Calculado |
| `tempo_resolucao` | `resolvido_at - aceito_at` | Calculado |

**Métricas derivadas:**
- Tempo médio de resposta (solicitado → aceito)
- Tempo médio de resolução (aceito → resolvido)
- Tempo médio total (solicitado → resolvido)
- Nº de solicitações por dia/semana/mês
- Tipos de problema mais frequentes
- Mesas com mais problemas

---

## 6. Notificações

| Evento | Quem recebe | O que vê |
|---|---|---|
| Nova solicitação | Mantimento | Push: "Máquina parada · Mesa 01" |
| Nova solicitação | Chefe de Fábrica | Feed: "0801 pediu ajuda · Mesa 01" |
| Solicitação aceita | Operário | Push: "Mantimento a caminho" |
| Solicitação aceita | Chefe de Fábrica | Feed: "Mantimento aceitou · Mesa 01" |
| Problema resolvido | Operário | Push: "Problema resolvido · Mesa 01" |
| Problema resolvido | Chefe de Fábrica | Feed: "Mantimento resolveu · Mesa 01 (8 min)" |
| Solicitação ignorada | Chefe de Fábrica | Alerta: "Solicitação ignorada · Mesa 01" |

---

## 7. Schema do banco

```sql
CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),

  -- Quem pediu
  requester_id UUID NOT NULL REFERENCES users(id),
  requester_matricula VARCHAR(10) NOT NULL,

  -- Onde
  table_id UUID REFERENCES tables(id),
  table_name VARCHAR(50),
  piece_id UUID REFERENCES pieces(id),
  piece_name VARCHAR(100),

  -- O que
  problem_type VARCHAR(50) NOT NULL,  -- 'machine_stopped', 'material_low', 'quality_doubt', 'other'
  problem_details TEXT,
  photo_url TEXT,

  -- Estado
  status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- 'pending', 'accepted', 'resolved', 'ignored'

  -- Quem resolveu
  maintainer_id UUID REFERENCES users(id),

  -- Timestamps
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  accepted_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,

  -- Resolução
  resolution_notes TEXT,

  -- Métricas calculadas
  response_time_seconds INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (accepted_at - requested_at))
  ) STORED,

  resolution_time_seconds INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (resolved_at - accepted_at))
  ) STORED,

  total_time_seconds INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (resolved_at - requested_at))
  ) STORED,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;

-- Operário vê as próprias solicitações
CREATE POLICY "op_own_requests" ON maintenance_requests
  FOR SELECT USING (auth.uid() = requester_id);

-- Mantimento vê todas da factory
CREATE POLICY "maintainer_all" ON maintenance_requests
  FOR ALL USING (
    get_user_role() = 'MANTIMENTO'
    AND factory_id = get_user_factory()
  );

-- Admin/Chefe vê tudo
CREATE POLICY "admin_all" ON maintenance_requests
  FOR SELECT USING (
    get_user_role() IN ('OWNER', 'CHEFE_FABRICA', 'SUPERVISOR')
    AND factory_id = get_user_factory()
  );

-- Índices
CREATE INDEX idx_maintenance_status ON maintenance_requests(status, factory_id);
CREATE INDEX idx_maintenance_requested ON maintenance_requests(requested_at DESC);
CREATE INDEX idx_maintenance_table ON maintenance_requests(table_id, requested_at DESC);
```

---

## 8. Permissões

| Ação | OPERARIO | MANTIMENTO | SOLDADOR | CHEFE_FABRICA | OWNER |
|---|---|---|---|---|---|
| Criar solicitação | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver solicitações | 👁 próprias | ✅ todas | 👁 | ✅ todas | ✅ todas |
| Aceitar solicitação | ❌ | ✅ | ❌ | ❌ | ❌ |
| Resolver solicitação | ❌ | ✅ | ❌ | ❌ | ❌ |
| Ignorar solicitação | ❌ | ✅ | ❌ | ❌ | ❌ |
| Ver métricas | ❌ | 👁 próprias | ❌ | ✅ | ✅ |

---

## 9. Decisões pendentes

| # | Decisão | Opções |
|---|---|---|
| 1 | App do Mantimento | Mesmo app do Operator (view diferente) ou app separado? |
| 2 | Botão de acionamento | "Máquina parada" dedicado, "Pedir ajuda" genérico, ou híbrido? |
| 3 | Rolê de mantimento | Fixo (sempre a mesma pessoa) ou rodízio por turno? |
| 4 | Foto obrigatória? | Obrigatória ou opcional na solicitação? |
| 5 | Tempo limite | Se ninguém aceitar em X min, escalar pro Chefe de Fábrica? |

---

## 10. Resumo visual

```
┌─────────────────────────────────────────────────────────────────┐
│                     FLUXO MANTIMENTO                            │
│                                                                 │
│  OPERÁRIO              MANTIMENTO            SUPERVISOR       │
│     │                      │                      │            │
│     ▼                      │                      │            │
│  ┌──────┐                 │                      │            │
│  │🆘    │                 │                      │            │
│  │PEDIR │                 │                      │            │
│  │AJUDA │                 │                      │            │
│  └──┬───┘                 │                      │            │
│     │                     │                      │            │
│     │  ┌─────────────────▼──┐                  │            │
│     │  │🔴 NOVA SOLICITAÇÃO │                  │            │
│     │  │Mesa 01 · Máq. parada│                  │            │
│     │  └────────┬───────────┘                  │            │
│     │           │                              │            │
│     │      ┌────▼────┐                        │            │
│     │      │ ACEITAR │                        │            │
│     │      └────┬────┘                        │            │
│     │           │                              │            │
│     │      ┌────▼────┐                        │            │
│     │      │RESOLVER │                        │            │
│     │      └────┬────┘                        │            │
│     │           │                              │            │
│     ▼           ▼                              ▼            │
│  ┌─────────────────────────────────────────────────────┐      │
│  │  TIMESTAMPS: 05:12 → 05:14 → 05:23 (11 min total)  │      │
│  │  FEED: "Mantimento resolveu Mesa 01 em 11 min"    │      │
│  └─────────────────────────────────────────────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
