# 13-ASSISTENCIA-TECNICA.md — Módulo de Assistência Técnica (Biblioteca de Problemas)

> **Status:** ✅ APROVADO — decisões do owner 2026-12-25
> **Última atualização:** 2026-12-25
> **Independência:** módulo próprio, separado da reposição de material (11-FALTA-MATERIAL.md)

---

## O que é

Sistema de pedido e acompanhamento de assistência técnica do chão de fábrica, com uma
**Biblioteca de Problemas** reutilizável: falhas conhecidas ficam registradas por
máquina, e cada vez que voltam a acontecer criam uma nova ocorrência com atendimento
próprio — nunca reabrindo nem apagando o histórico antigo.

## As três entidades

| Entidade | O que é | Exemplo |
|---|---|---|
| **Problema** | Registro reutilizável da falha conhecida (biblioteca) | "Robô não avança para a marcha 2; só funciona na marcha 1" — Robô 2 · Mesa 3 |
| **Ocorrência** | Cada vez que a falha acontece e alguém pede assistência | 3ª vez que esse problema aparece → ocorrência nº 3 |
| **Atendimento** | A intervenção realizada pelo MANTIMENTO | Aceite → início → fim → quem encerrou |

> **Regra de ouro:** problema ≠ ocorrência ≠ atendimento. Repetição sempre cria
> **nova ocorrência**, ligada ao mesmo problema histórico. Atendimentos antigos nunca
> são reabertos nem apagados.

---

## Decisões aprovadas (owner, 2026-12-25)

| # | Decisão |
|---|---|
| 1 | Quem abre ocorrência: **OPERARIO, SOLDADOR, CHEFE_FABRICA e OWNER**. SUPERVISOR, MANTIMENTO e PARCEIRO ficam de fora do registro |
| 2 | Entrada da biblioteca é por **fábrica + robô + mesa + descrição**. Problemas semelhantes em outras máquinas aparecem como entradas separadas na busca — **históricos nunca se misturam** |
| 3 | **1 ocorrência = 1 atendimento.** Falha voltou depois de encerrada → nova ocorrência, novo atendimento |
| 4 | Encerramento é **direto**, por MANTIMENTO **ou** pelo solicitante, com `closed_by_role` registrado |
| 5 | Notificações: **MANTIMENTO recebe na criação**; **solicitante recebe quando alguém aceita**. **Correção (2026-12-25):** OWNER e CHEFE_FABRICA têm **visibilidade total em tempo real** de todos os eventos da fábrica — via Supabase Realtime, sem depender de notificação nem de refresh |
| 6 | MVP **sem categorias obrigatórias** — descrição livre + máquina. Categorias entram depois, com analytics |
| 7 | **Sem UNIQUE de descrição.** Sistema busca problemas semelhantes na mesma fábrica/robô/mesa e mostra em "Problemas anteriores". Duplicado exato → aviso + confirmação obrigatória, mas entrada distinta é permitida quando a falha for realmente diferente |

---

## Regra do snapshot (essencial)

Cada ocorrência guarda:

- Referência à entrada da biblioteca (`problem_id`)
- **Fotografia dos dados no momento do registo**: descrição (`description_snapshot`),
  robô e mesa como estavam naquele instante

Assim, edições futuras na biblioteca **não reescrevem o histórico antigo**. O que foi
registrado na 1ª ocorrência permanece exatamente como estava, mesmo que a entrada da
biblioteca seja atualizada depois.

---

## Fluxo completo

```
1. TRABALHADOR PEDE ASSISTÊNCIA
   Escreve a descrição (livre) · confirma fábrica, mesa e robô
   ↓ (enquanto digita)
2. BUSCA "PROBLEMAS ANTERIORES"
   Sistema procura problemas semelhantes na mesma fábrica + robô + mesa
   → Trabalhador reutiliza um existente (ocorrência nova no mesmo problema)
     ou cria um problema novo
   ↓ (duplicado exato)
3. AVISO + CONFIRMAÇÃO
   "Já existe um problema parecido nessa máquina. Reutilizar?"
   [Reutilizar] [Criar novo mesmo assim]  ← confirmação obrigatória
   ↓
4. OCORRÊNCIA CRIADA (status: aberto)
   Snapshot salvo · MANTIMENTO recebe notificação
   ↓
5. MANTIMENTO ACEITA
   Fica identificado como responsável · solicitante é notificado
   Status: em_atendimento · início registrado (accepted_at)
   ↓
6. ENCERRAMENTO (qualquer uma das duas partes)
   MANTIMENTO marca resolvido  →  OU  →  solicitante confirma resolução
   Fim registrado (ended_at) · closed_by_role = MANTIMENTO | SOLICITANTE
   Status: resolvido
   ↓
7. HISTÓRICO PRESERVADO
   Ocorrência, atendimento e snapshot ficam arquivados para sempre.
   Se o problema voltar: nova ocorrência (nº N+1), mesmo problema histórico.
```

---

## Acompanhamento em tempo real (OWNER e CHEFE_FABRICA)

OWNER e CHEFE_FABRICA têm **visibilidade total e em tempo real** de tudo o que
acontece na fábrica. Não são apenas consumidores de relatórios — têm acompanhamento
operacional contínuo. Na Assistência Técnica, acompanham:

- Quem pediu ajuda e quando
- Qual problema foi comunicado
- Qual robô e mesa estão envolvidos
- Quem do MANTIMENTO aceitou o chamado
- Quem está responsável pelo atendimento
- Quando começou e terminou a intervenção
- Quem encerrou o atendimento
- Se foi resolvido ou voltou a acontecer

### Atividade recente (painel)

```
● Novo pedido de assistência      — Pendente · Operário solicitou ajuda · Robô 2 · Mesa 3
● Chamado aceito                  — Trabalhador de MANTIMENTO assumiu a responsabilidade
● Assistência iniciada            — Intervenção em andamento
● Problema resolvido              — Atendimento encerrado e histórico atualizado
```

### Regra arquitetural

Os eventos são **registados no backend** e disponibilizados por **Supabase Realtime**,
respeitando as permissões (RLS por fábrica). A informação **não pode depender de
alguém atualizar a página** — o painel reflete o estado atual do servidor em tempo real.

> Esta visibilidade em tempo real é **transversal a todos os módulos** da fábrica
> (produção, reposição, assistência, anomalias), não apenas da Assistência Técnica.

---

## Telas

### 1. Pedir assistência (trabalhador)

```
┌─────────────────────────────┐
│  🆘 PEDIR ASSISTÊNCIA       │
├─────────────────────────────┤
│  Descreva o problema:       │
│  ┌───────────────────────┐  │
│  │ Robô não avança p/... │  │
│  └───────────────────────┘  │
│                             │
│  🔎 Problemas anteriores:   │  ← busca ao digitar (mesma
│  ┌───────────────────────┐  │    fábrica + robô + mesa)
│  │ ● Robô não avança...  │  │
│  │   12 ocorrências      │  │
│  │ ○ Outro problema      │  │
│  └───────────────────────┘  │
│                             │
│  🏭 Fábrica: MGM-1 (ativa)  │
│  🔩 Mesa:   [Mesa 3 ▾]      │
│  🤖 Robô:   [Robô 2  ▾]     │
│                             │
│  [ENVIAR PEDIDO]            │
└─────────────────────────────┘
```

**Reutilizar** seleciona o problema existente → cria ocorrência nova já preenchida
com a descrição anterior. **"Outro problema"** → cria entrada nova na biblioteca.

### 2. Aviso de duplicado exato

```
┌─────────────────────────────┐
│  ⚠️ Problema parecido       │
├─────────────────────────────┤
│  Já existe nesta máquina:   │
│  "Robô não avança p/ marcha │
│   2; só funciona na 1"      │
│  12 ocorrências históricas  │
│                             │
│  [REUTILIZAR ESTE]          │
│  [CRIAR NOVO MESMO ASSIM]   │  ← exige confirmação explícita
└─────────────────────────────┘
```

### 3. Ocorrência em andamento (visão trabalhador)

```
┌─────────────────────────────┐
│  🔧 ASSISTÊNCIA — MESA 3    │
├─────────────────────────────┤
│  Problema: Robô não avança  │
│  p/ marcha 2 (ocorrência 3) │
│                             │
│  Status: EM ATENDIMENTO     │
│  Responsável: Carlos (MNT)│
│  Início: 14:32              │
│                             │
│  [✅ CONFIRMAR RESOLUÇÃO]   │  ← solicitante pode encerrar
└─────────────────────────────┘
```

### 4. Biblioteca de problemas (visão fábrica)

```
┌──────────────────────────────────┐
│  📚 BIBLIOTECA DE PROBLEMAS      │
├──────────────────────────────────┤
│  Robô 2 · Mesa 3                 │
│  ┌────────────────────────────┐  │
│  │ Robô não avança p/ marcha 2│  │
│  │ ● Problema conhecido       │  │
│  │ 12 ocorrências históricas  │  │
│  │ [Ver histórico]            │  │
│  └────────────────────────────┘  │
│                                  │
│  🔎 Semelhantes em outras        │  ← busca NÃO mistura:
│     máquinas: [ver]              │  entradas separadas, sempre
└──────────────────────────────────┘
```

O histórico de cada entrada mostra: cada ocorrência, responsável do atendimento,
início, fim, duração e **quem encerrou** (MANTIMENTO ou solicitante).

---

## Analytics futuros (não MVP)

Com problema/ocorrência/atendimento separados e snapshot preservado, no futuro o
sistema responde sem migração de dados:

- Quais são as falhas mais recorrentes (por máquina e na fábrica)
- Quais robôs/mesas dão mais problemas
- Quanto tempo a manutenção demora a resolver (tempo de atendimento)
- Taxa de repetição após "resolvido" (problemas que voltam)

---

## Relação com `08-MANTIMENTO.md` (Modo Rolê Mantimento)

`08-MANTIMENTO.md` é um **DRAFT de 2026-12-23** que descreve o mesmo papel operacional
sem a biblioteca de problemas. Onde houver conflito, **este módulo (aprovado) prevalece**:

| Ponto | 08-MANTIMENTO.md (DRAFT) | Este módulo (APROVADO) |
|---|---|---|
| Notificação | Mantimento + Chefe de Fábrica | MANTIMENTO notificado; solicitante avisado no aceite; OWNER + CHEFE_FABRICA com **visibilidade total em tempo real** (Realtime) |
| Encerramento | Só o Mantimento marca resolvido | MANTIMENTO **ou** solicitante, com papel registrado |
| Histórico | Pedido isolado, sem reutilização | Biblioteca com problema/ocorrência/atendimento |
| Máquina | Mesa implícita | Fábrica + robô + mesa explícitos, com snapshot |

> Recomendação: marcar `08-MANTIMENTO.md` como **HISTÓRICO** (superseded by this module)
> após aprovação desta spec — decisão do owner.

---

*Documento vivo. Novos cenários via PR + aprovação do owner.*
