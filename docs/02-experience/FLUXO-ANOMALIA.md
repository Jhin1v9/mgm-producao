# FLUXO-ANOMALIA.md — Lógica Final de Detecção de Anomalia

> **Status:** ✅ CONFIRMADO PELO OWNER
> **Data:** 2026-12-23
> **Princípio:** O operador NUNCA é penalizado. O sistema procura ENTENDER a ocorrência.

---

## Regra de Ouro

> **A referência de tempo só é atualizada por peça concluída em condições normais de produção.**

Não atualizar por:
- Avaria
- Paragem intencional
- Falta de material
- Intervenção de manutenção
- Interrupção ou ciclo incompleto

---

## Fluxo Completo

```
┌─────────────────────────────────────────────────────────────┐
│  1. SISTEMA DETECTA ANOMALIA                               │
│                                                             │
│  Maior tempo histórico:     5 minutos                      │
│  Tolerância dinâmica:      10 minutos                      │
│  Limite de anomalia:       15 minutos                      │
│  Peça atual:               21 minutos → ULTRAPASSOU         │
│                                                             │
│  ┌─────────────────────────┐                                │
│  │  ⚠️ POSSÍVEL ANOMALIA  │                                │
│  │     DE PRODUÇÃO         │                                │
│  ├─────────────────────────┤                                │
│  │                         │                                │
│  │  Tempo da peça: 21 min  │                                │
│  │  Tempo normal:  2-5 min │                                │
│  │                         │                                │
│  │  Aconteceu alguma       │                                │
│  │  coisa? Tem algum       │                                │
│  │  problema?              │                                │
│  │                         │                                │
│  │  [SIM, ACONTECEU]       │                                │
│  │  [NÃO, SEM PROBLEMA]    │                                │
│  │                         │                                │
│  └─────────────────────────┘                                │
└─────────────────────────────────────────────────────────────┘
```

---

## Se responder SIM (houve avaria/problema)

**O sistema NÃO usa esse tempo para atualizar a referência.**

```
┌─────────────────────────┐
│  O que aconteceu?       │
├─────────────────────────┤
│                         │
│  ● Avaria do robô       │
│  ○ Problema na soldadura│
│  ○ Falta de material    │
│  ○ Troca/preparo peça  │
│  ○ Paragem intencional  │
│  ○ Problema equipamento │
│  ○ Outro                │
│                         │
│  [CONFIRMAR]            │
│                         │
└─────────────────────────┘
```

### Se selecionar AVARIA:

```
┌─────────────────────────┐
│  🔧 COMO PRETENDE       │
│     RESOLVER?           │
├─────────────────────────┤
│                         │
│  [🔧 RESOLVER SOZINHO]  │
│  Operador assume e      │
│  registra o resultado   │
│                         │
│  [📞 CHAMAR MANUTENÇÃO] │
│  Cria pedido no Modo    │
│  Mantimento com contexto│
│                         │
└─────────────────────────┘
```

**Atenção:** "resolver sozinho" não significa que o operador pode intervir em sistemas para os quais não está autorizado. **As regras de segurança da fábrica continuam a prevalecer.**

---

## Se responder NÃO (sem avaria)

**O sistema NÃO assume que está tudo bem e NÃO altera automaticamente o máximo histórico.**

Pergunta o motivo do tempo excedido e registra como **anomalia sem avaria identificada**.

> Isso é importante porque pode existir uma anomalia de produção **sem existir uma avaria técnica.**

---

## Visibilidade — OWNER e Chefe de Fábrica

**Todas as ocorrências ficam disponíveis para os dois responsáveis, independentemente da resposta do operador.**

| Informação | Registro |
|---|---|
| Robô e mesa | Identificação |
| Peça e programa | Contexto de produção |
| Tempo máximo histórico | Referência anterior |
| Tempo da ocorrência | Duração observada |
| Operador | Quem respondeu |
| Resposta | Sim ou não |
| Motivo | Explicação selecionada |
| Manutenção | Solicitada ou não |
| Resolução | Quem resolveu e como |
| Duração da paragem | Tempo total |
| Histórico | Datas e alterações |

**Também recebem avisos das avarias registradas no Modo Robô Parado**, mesmo quando não foram originadas por detecção automática de anomalia.

---

## Duas Fontes de Informação

| Fonte | O que faz |
|---|---|
| **Inteligência de produção** | Aprende os tempos reais e identifica desvios |
| **Gestão de ocorrências** | Registra explicações, avarias, paragens, intervenções e tempos de resolução |

Isso permite ao OWNER e ao Chefe de Fábrica perceber **não apenas quanto se produziu, mas também por que razão a produção demorou, quem foi chamado e quanto tempo a fábrica perdeu em cada ocorrência.**

---

## Integração com Modo Robô Parado

O **Modo Robô Parado** já existe no app do operário. Quando o operário para a máquina manualmente:

1. Escolhe o motivo (avaria, material, troca, etc.)
2. Se avaria → oferece "resolver sozinho" ou "chamar manutenção"
3. Se chamar manutenção → cria pedido no Modo Mantimento
4. **Tudo vai pro OWNER + Chefe automaticamente**

A detecção automática de anomalia é um **complemento** — pega os casos onde o operário **não** apertou o botão de parada mas a máquina parou mesmo assim.

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
