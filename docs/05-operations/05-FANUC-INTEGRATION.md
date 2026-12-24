# 05-FANUC-INTEGRATION.md — Integração FANUC (FUTURO — FORA DO MVP)

> **Status:** ⛔ FUTURO — FORA DO MVP (marcado em 2026-12-24, item F3 do CORRECOES-PRE-SWARM)
> **Última atualização:** 2026-12-24
> **Fonte:** Brainstorm owner via ChatGPT 2026-12-21
>
> Este documento **não** é requisito do MVP e **não** cria dependência de hardware FANUC
> na primeira implementação (alinhado com `docs/03-architecture/00-PROPOSTA-IMPLEMENTACAO.md`,
> item F2). Todo o conteúdo abaixo — funcionalidades, arquitetura, schema e custos — é
> **especificação preservada para fase futura**: requisitos e hipóteses permanecem como
> estavam, pendentes de **validação em hardware real** antes de qualquer implementação.
> Nada aqui foi implementado, testado ou confirmado em ambiente de produção.

---

## Visão geral

Integração **direta com os robôs FANUC** pra monitoramento em tempo real, logs de erros e visualização virtual do chão de fábrica.

> **No MVP (v1):** o operador **regista manualmente** cada produção na aplicação e o
> sistema **atualiza o contador da peça fabricável** a partir desse registo. Não há
> leitura direta dos controladores FANUC, e o v1 **não depende** de gateway, FOCAS ou
> comunicação com os robôs. O gateway, o polling FOCAS e as tabelas descritas abaixo
> entram numa fase posterior, após validação do hardware real. A arquitetura proposta
> aqui serve como especificação de referência, não como plano executável do v1.

---

## Funcionalidades sonhadas

### 1. **Monitoramento em tempo real dos robôs**

```
┌─────────────────────────────────────────┐
│  🤖 ROBÔS EM TEMPO REAL                 │
├─────────────────────────────────────────┤
│                                         │
│  ROBÔ 1 (Mesa 01/02)                   │
│  ├─ Status: 🟢 EM PRODUÇÃO              │
│  ├─ Linha: 47/120                       │
│  ├─ Modo: AUTOMÁTICO                    │
│  ├─ Peça: ALSINA                        │
│  └─ Programa: ALSINA_V3.TP              │
│                                         │
│  ROBÔ 2 (Mesa 03/04)                   │
│  ├─ Status: 🔴 ERRO                     │
│  ├─ Linha: 89/120                       │
│  ├─ Modo: MANUAL (ajustando pontos)     │
│  ├─ Erro: ARC START ERROR               │
│  ├─ Peça: CONTENEDOR                    │
│  └─ Programa: CONT_V2.TP                │
│                                         │
│  [Selecionar robô pra ver detalhes]      │
│                                         │
└─────────────────────────────────────────┘
```

**Informações em tempo real:**
- Status: produzindo / parado / erro / manual
- Linha atual do programa (ex: 47/120)
- Modo: automático ou manual
- Erro atual (se houver): ARC START ERROR, etc
- Peça sendo produzida
- Nome do programa

---

### 2. **Logs de erros detalhados**

```
┌─────────────────────────────────────────┐
│  📋 LOG DE ERROS — ROBÔ 2               │
├─────────────────────────────────────────┤
│                                         │
│  🔴 14:32:15 — ARC START ERROR           │
│  ├─ Mesa: 03                            │
│  ├─ Peça: CONTENEDOR                    │
│  ├─ Programa: CONT_V2.TP               │
│  ├─ Linha: 89                           │
│  └─ Operário: Léo                       │
│                                         │
│  🔴 11:15:42 — ARC START ERROR           │
│  ├─ Mesa: 03                            │
│  ├─ Peça: CONTENEDOR                    │
│  ├─ Programa: CONT_V2.TP               │
│  ├─ Linha: 45                           │
│  └─ Operário: Léo                       │
│                                         │
│  🟡 09:20:10 — MODO MANUAL ATIVADO      │
│  ├─ Mesa: 03                            │
│  └─ Motivo: Ajustando pontos de solda   │
│                                         │
│  [Exportar log] [Filtrar por robô]      │
│                                         │
└─────────────────────────────────────────┘
```

**Cada erro loga:**
- Timestamp exato
- Tipo do erro (ARC START ERROR, etc)
- Mesa afetada
- Peça sendo produzida
- Programa rodando
- Linha do programa
- Operário responsável

---

### 3. **Teach Pendant Virtual**

```
┌─────────────────────────────────────────┐
│  🎮 TEACH PENDANT VIRTUAL — ROBÔ 2      │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────────────────────────┐   │
│  │                                 │   │
│  │   [Visualização 3D do robô]     │   │
│  │                                 │   │
│  │   Mostra posição atual da      │   │
│  │   tocha e pontos de solda      │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  LINHA ATUAL: 89/120                    │
│  ├─ 88: L P[88] 100% FINE              │   ← linhas executadas
│  ├─ 89: L P[89] 100% FINE              │   ← linha atual (destaque)
│  └─ 90: L P[90] 100% FINE              │   ← próximas linhas
│                                         │
│  MODO: AUTOMÁTICO                       │
│  VELOCIDADE: 100%                       │
│                                         │
│  [▶ Continuar] [⏸ Pausar] [🛑 Parar]   │
│  [← Anterior] [Próxima →]              │
│                                         │
└─────────────────────────────────────────┘
```

**Funcionalidades:**
- Ver linha atual do programa em tempo real
- Navegar pelas linhas (anterior/próxima)
- Ver posição do robô em 3D
- Pausar/continuar (remoto)
- Ver modo (automático/manual)

---

### 4. **Visualização do chão de fábrica**

```
┌─────────────────────────────────────────┐
│  🏭 CHÃO DE FÁBRICA — TEMPO REAL        │
├─────────────────────────────────────────┤
│                                         │
│   MESA 01      MESA 02      MESA 03     │
│   ┌─────┐      ┌─────┐      ┌─────┐    │
│   │ 🤖1 │      │ 🤖1 │      │ 🤖2 │    │
│   │ 🟢  │      │ 🟢  │      │ 🔴  │    │
│   │ALSINA│     │ALSINA│     │CONT. │    │
│   └─────┘      └─────┘      └─────┘    │
│    Felipe       Maria        Léo       │
│                                         │
│   MESA 04                               │
│   ┌─────┐                               │
│   │ 🤖2 │                               │
│   │ 🟡  │                               │
│   │MAN. │  ← modo manual               │
│   └─────┘                               │
│    (livre)                              │
│                                         │
│  Legenda: 🟢 produzindo 🔴 erro 🟡 manual│
│                                         │
└─────────────────────────────────────────┘
```

**Owner e chefe de fábrica veem:**
- Qual robô tá em qual mesa
- Status em tempo real
- Quem tá operando
- Qual peça tá sendo feita

---

### 5. **Notificações de erro**

```
🔴 Tasukete Alerta — ROBÔ 2

ARC START ERROR
Mesa 03 · CONTENEDOR
Linha 89 · Programa CONT_V2.TP
Operário: Léo

[Ver no app] [Ver teach pendant virtual]
```

**Quem recebe:**
- Owner
- Chefe de Fábrica (chefe de fábrica)
- Supervisor (se houver)

---

## Arquitetura técnica (proposta)

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Robô FANUC  │────▶│  Gateway PC  │────▶│  Supabase    │
│  (FOCAS)     │     │  (Node.js)   │     │  (Realtime)  │
│              │     │              │     │              │
│ - Status     │     │ - Polling    │     │ - Broadcast  │
│ - Linha      │     │ - Parse      │     │ - Storage    │
│ - Erros      │     │ - WebSocket  │     │ - Alerts     │
│ - Modo       │     │              │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  Admin Web   │
                     │  (Visual)    │
                     └──────────────┘
```

### Gateway PC (na fábrica)

```ts
// gateway-fanuc/index.ts
// Roda num PC na rede da fábrica, conecta nos robôs via FOCAS

import { FanucConnector } from './fanuc-connector'
import { SupabaseClient } from '@supabase/supabase-js'

const robots = [
  { id: 'ROBOT-1', ip: '192.168.1.10', mesa: ['MESA-01', 'MESA-02'] },
  { id: 'ROBOT-2', ip: '192.168.1.11', mesa: ['MESA-03', 'MESA-04'] },
]

async function pollRobot(robot: Robot) {
  const fanuc = new FanucConnector(robot.ip)

  // Pega status a cada 1 segundo
  setInterval(async () => {
    const status = await fanuc.getStatus()
    // {
    //   running: true,
    //   line: 89,
    //   totalLines: 120,
    //   mode: 'auto', // ou 'manual'
    //   error: null, // ou 'ARC START ERROR'
    //   program: 'CONT_V2.TP'
    // }

    // Envia pro Supabase Realtime
    await supabase.channel(`robot:${robot.id}`).send({
      type: 'broadcast',
      event: 'status_update',
      payload: {
        robotId: robot.id,
        ...status,
        timestamp: new Date().toISOString()
      }
    })

    // Se erro novo, salva no log
    if (status.error && status.error !== lastError) {
      await supabase.from('robot_errors').insert({
        robot_id: robot.id,
        error_type: status.error,
        line: status.line,
        program: status.program,
        mesa: robot.mesa[0], // qual mesa tá usando
        // ... operário, peça, etc (vinculado via sistema)
      })

      // Notifica owner + chefe de fábrica
      await notifyError(robot, status)
    }
  }, 1000)
}

robots.forEach(pollRobot)
```

---

## Schema adicional

```sql
-- Status atual dos robôs (tabela volátil, atualizada constantemente)
CREATE TABLE robot_status (
  robot_id TEXT PRIMARY KEY,        -- 'ROBOT-1', 'ROBOT-2'
  factory_id UUID REFERENCES factories(id),
  mesa_id UUID REFERENCES tables(id),

  running BOOLEAN,
  line INT,
  total_lines INT,
  mode TEXT CHECK (mode IN ('auto', 'manual')),
  error TEXT,                       -- NULL se sem erro
  program TEXT,

  operator_id UUID REFERENCES operators(id),  -- quem tá operando
  piece_id UUID REFERENCES pieces(id),        -- qual peça

  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Log de erros dos robôs
CREATE TABLE robot_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  robot_id TEXT NOT NULL,
  factory_id UUID REFERENCES factories(id),
  mesa_id UUID REFERENCES tables(id),

  error_type TEXT NOT NULL,         -- 'ARC START ERROR', etc
  line INT,
  program TEXT,

  operator_id UUID REFERENCES operators(id),
  piece_id UUID REFERENCES pieces(id),

  resolved BOOLEAN DEFAULT false,
  resolved_by UUID REFERENCES operators(id),
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT now()
);

-- Índices
CREATE INDEX idx_robot_errors_unresolved ON robot_errors(factory_id) WHERE resolved = false;
CREATE INDEX idx_robot_errors_robot ON robot_errors(robot_id, created_at DESC);
```

---

## Fases de implementação

| Fase | O que entrega | Esforço |
|---|---|---|
| **2.1** | Log de erros básico (polling a cada 5s) | M |
| **2.2** | Status em tempo real (WebSocket) | M |
| **2.3** | Teach pendant virtual (ver linhas) | G |
| **2.4** | Visualização 3D do robô | G |
| **2.5** | Controle remoto (pausar/continuar) | G |

---

## Custos

| Item | Custo | Notas |
|---|---|---|
| FOCAS (licença FANUC) | €€€ | Hipótese: necessário pra acesso Ethernet — **não confirmado**, requer validação no modelo/controlador real |
| PC gateway | € | Hipótese: PC básico deve servir — requisitos exatos pendentes de validação |
| Desenvolvimento | €€€ | Complexidade alta |

**Alternativa futura (fora do MVP):** botão físico USB — após definição e validação do
mecanismo, o operário poderia registar início/parada por botão e o sistema calcularia a
produção a partir desses eventos. **Não** é requisito do v1 e não deve ser necessário
para o funcionamento dos contadores.

---

*Documentado de brainstorm do owner — implementar numa fase futura (pós-MVP), quando o core estiver estabilizado e o hardware FANUC tiver sido validado em ambiente real. Conteúdo preservado como especificação de referência; nada implementado ou testado até aqui.*
