# 05-OPERATOR-MESAS.md — Interface por Mesa (Multi-Produção)

> **Status:** ✅ APROVADO — Opção B (mesas fixas) escolhida 2026-12-21
> **Última atualização:** 2026-12-24
> **Decisão do owner:** Opção B (mesas fixas) escolhida em 2026-12-21

---

## Contexto

Operários da MGM trabalham em **2 mesas simultaneamente** (ex: Alsina numa, Contenedor na outra). Precisam registrar produção de ambas sem trocar de tela toda hora.

## Decisão: Mesas Fixas (Opção B)

Cada operário seleciona suas mesas no início do turno. Cada mesa vira um "slot" fixo na tela.

> **Regra do owner:** NÃO mostrar temporizadores visíveis ao operador. O tempo de ciclo é calculado automaticamente pelo sistema (ver 09-DETECCAO-ANOMALIA.md e FLUXO-ANOMALIA.md). O operador só vê contadores de peças.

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
│  │ Hoje: 15 boas     │   │
│  │      2 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]          │   │
│  │ [+1 RUIM]         │   │
│  │ [🔄 TROCAR PEÇA]  │   │
│  │ [⏸ PARAR]         │   │
│  └───────────────────┘   │
│                         │
│  ┌─ MESA 02 ─────────┐   │
│  │ CONTENEDOR        │   │
│  │ Hoje: 7 boas      │   │
│  │      0 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]          │   │
│  │ [+1 RUIM]         │   │
│  │ [🔄 TROCAR PEÇA]  │   │
│  │ [⏸ PARAR]         │   │
│  └───────────────────┘   │
│                         │
│  ⏳ 2 pendentes de sync   │
└─────────────────────────┘
```

> **Sem temporizadores visíveis.** O sistema calcula o tempo de ciclo automaticamente em background. Se detectar parada inusual, alerta o OWNER + Chefe de Fábrica (não o operador).

---

## Classificação de qualidade (4 estados)

| Classificação | Quando usar | Foto | Descrição | Motivo |
|---|---|---|---|---|
| **BOA** | Peça sem defeito | ❌ Não | ❌ Não | ❌ Não |
| **RETRABALHO** | Peça com defeito reparável pelo soldador | ⚠️ Opcional | ⚠️ Opcional | ✅ Sim |
| **RUIM** | Peça com defeito irreparável | ✅ Sim | ✅ Sim | ✅ Sim |
| **EM DÚVIDA** | Operário não tem certeza | ✅ Sim | ✅ Sim | ⚠️ Opcional |

> **Regra do owner:** Foto e descrição são obrigatórias SÓ pra RUIM. RETRABALHO e EM DÚVIDA têm regras próprias. Não generalizar.

---

## Registro de peça BOA

**Ação:** tocar no botão verde `[+1 BOA]`

**Comportamento:**
1. Contador incrementa imediatamente (feedback visual + som opcional)
2. Registro vai pra fila de sync (offline-first)
3. **Sem foto, sem texto** — só contagem
4. Badge atualiza: "Hoje: 16 boas"

---

## Registro de peça RUIM

**Ação:** tocar no botão vermelho `[+1 RUIM]`

**Comportamento:**
1. Abre modal de feedback
2. **Foto obrigatória** (da peça defeituosa)
3. **Descrição obrigatória** (texto do problema)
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

## Registro de RETRABALHO

**Ação:** selecionar "Retrabalho" no modal de qualidade

**Comportamento:**
1. Foto opcional (se o defeito for visível)
2. Descrição opcional
3. **Motivo obrigatório** (pra rastreabilidade)
4. Peça vai pra fila do soldador

> **Regra:** Retrabalho NÃO incrementa o contador de produção (a peça já foi contada quando fabricada). Só registra a ocorrência de qualidade.

---

## Registro de EM DÚVIDA

**Ação:** selecionar "Em dúvida" no modal de qualidade

**Comportamento:**
1. **Foto obrigatória** (pra análise do soldador)
2. **Descrição obrigatória** (explicar a dúvida)
3. Motivo opcional
4. Peça vai pra fila de análise do soldador

---

## Memória Inteligente de Problemas

O sistema **aprende** quais peças mais dão determinado problema e sugere atalhos.

### Como funciona

Baseado nas ocorrências registradas, o sistema calcula os motivos mais frequentes por tipo de peça e apresenta como atalhos no topo do modal.

### Atalhos inteligentes

Quando operário abre modal de peça ruim, os 2-3 motivos mais comuns aparecem como botões grandes. O resto fica atrás do campo de busca.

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

## Notificação em tempo real pro Supervisor

Quando operário registra peça ruim, o Supervisor recebe notificação em tempo real com foto, mesa, peça, motivo e operador.

---

## Papéis e relações definidos para v1

| Papel | Descrição |
|---|---|
| **OWNER** | Dono da fábrica, autoridade administrativa |
| **CHEFE_FABRICA** | Comanda a operação de solda |
| **SUPERVISOR** | Subordinado ao chefe, gerencia turnos |
| **SOLDADOR** | Solda manual, análise de dúvidas |
| **OPERARIO** | Trabalhador da máquina |
| **MANTIMENTO** | Resolve problemas técnicos |

> **Nota:** papéis definidos documentalmente para a v1 — a implementação no software ainda não começou.
>
> **PARCEIRO não é papel de autorização.** É uma relação operacional entre operários da mesma mesa (ex: Léo e Carlos dividem Mesa 03), definida em `03-USER-ROLES-PERMISSIONS.md`.
>
> Ver `03-USER-ROLES-PERMISSIONS.md` para a matriz completa de permissões.

---

## Schema (referência — ver 01-DATABASE-SCHEMA.md)

> **Nota:** As tabelas abaixo são referenciadas no schema central. Este documento descreve o comportamento da UI, não o schema detalhado.

| Tabela | Descrição |
|---|---|
| `cells` | Mesas de trabalho |
| `piece_productions` | Registro de produção (fonte de verdade) |
| `piece_counters` | Cache dos contadores |
| `production_defects` | Registro de defeitos com foto |
| `problem_reasons` | Motivos de defeito com foto de exemplo |

---

## Atualizações necessárias em outros docs

| Doc | O que mudar |
|---|---|
| `01-PRODUCT-REQUIREMENTS.md` | Adicionar FR-OP-011 (multi-mesa), FR-OP-012 (peça boa/ruim/retrabalho/em dúvida), FR-OP-013 (memória inteligente) |
| `02-OPERATOR-PWA.md` | Substituir tela T3/T5 por interface de mesas |
| `04-BACKEND-ARCHITECTURE.md` | Referenciar tabelas do schema central |
| `05-API-CONTRACTS.md` | Adicionar POST /register-defect, GET /smart-shortcuts |
| `03-USER-ROLES-PERMISSIONS.md` | Matriz completa (já atualizada) |
| `04-USER-FLOWS.md` | Adicionar fluxo de seleção de mesas e registro de defeito |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
