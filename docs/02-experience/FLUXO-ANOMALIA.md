# FLUXO-ANOMALIA.md — Lógica Final de Detecção de Anomalia

> **Status:** ✅ CONFIRMADO PELO OWNER + PROTEÇÕES TÉCNICAS APLICADAS
> **Data:** 2026-12-23
> **Versão:** 3.0 — Revisão de engenharia sênior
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

## 1. Terminologia Uniformizada

| Cargo | Papel | Onde aparece |
|---|---|---|
| **OWNER** | Dono da fábrica — administra o app | Supervisor (tudo) |
| **CHEFE_FABRICA** | Comanda a operação de solda | Supervisor (tudo) |
| **Chefe de Soldadura** | ⚠️ NÃO USAR — termo obsoleto | Substituído por CHEFE_FABRICA |

**Regra:** todos os docs usam **OWNER + CHEFE_FABRICA**. Nenhum doc usa "Chefe de Soldadura".

---

## 2. Definição Técnica do Relógio

### Dois relógios separados — sem mistura

| Relógio | Começa | Termina | O que mede |
|---|---|---|---|
| **Tempo de produção da peça** | Início efetivo do ciclo | Fim efetivo do ciclo | Quanto tempo levou pra fabricar |
| **Tempo de espera entre peças** | Fim da peça anterior | Início da próxima peça | Preparação, troca, inspeção |

### Modo manual vs automático

| Modo | O que mede | Como identifica |
|---|---|---|
| **Manual (v1)** | Intervalo observado entre registos | `source: 'manual'` |
| **Automático (futuro)** | Ciclo real do robô | `source: 'automatic'` — sinal validado do FANUC |

**Regra:** no modo manual, o sistema **nunca** apresenta o intervalo como "tempo de ciclo automático do robô". É **intervalo observado entre registos manuais**.

---

## 3. Proteção Contra Alertas Duplicados

### Uma ocorrência por ciclo

```
Peça ultrapassa limite
    ↓
Criar UMA ocorrência
    ↓
Monitorar o MESMO ciclo (não criar outra)
    ↓
Atualizar duração e estado da ocorrência existente
    ↓
Fechar quando: ciclo termina OU situação resolvida
```

**Regras:**
- Não criar ocorrência nova a cada minuto
- Atualizar a existente com tempo decorrido
- Se situação se repete numa peça posterior → nova ocorrência, ligada ao histórico anterior

---

## 4. Três Estados de Validação

Toda anomalia registrada passa por validação:

| Estado | Significado | Quem valida |
|---|---|---|
| **Pendente de análise** | Anomalia registrada, operário respondeu, aguardando validação | — |
| **Validada como normal** | Tempo pode entrar na aprendizagem | Chefe de Fábrica ou OWNER |
| **Excluída da referência** | Tempo NÃO pode alterar o máximo histórico | Chefe de Fábrica ou OWNER |

**Regra:** a resposta do operador **nunca** altera silenciosamente a inteligência do sistema. Sempre passa por validação humana.

---

## 5. Fluxo Técnico Completo

```
┌─────────────────────────────────────────────────────────────────┐
│  MONITORIZAÇÃO DO TEMPO DA PEÇA                                │
│  (a cada 30 segundos)                                          │
└──────────────────────────┬──────────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  COMPARAÇÃO COM REFERÊNCIA                                     │
│  T_individual > T_máximo_válido × 3?                           │
└──────────────────────────┬──────────────────────────────────────┘
                           │ SIM
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  CRIAR OCORRÊNCIA (uma só, sem duplicar)                       │
│  Notificar OWNER + CHEFE_FABRICA                                │
│  Status: PENDENTE_DE_RESPOSTA                                  │
└──────────────────────────┬──────────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  PERGUNTA AO OPERADOR (não bloqueia o trabalho)               │
│  "Aconteceu alguma coisa? Tem algum problema?"                 │
│                                                                 │
│  [SIM]                    [NÃO]                    [ignorar]   │
│  houve problema          sem problema              não responde│
└──────┬─────────────────────┬──────────────────────┬────────────┘
       │                     │                      │
       ▼                     ▼                      ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────────┐
│ SIM: PROBLEMA│    │ NÃO: SEM    │    │ SILÊNCIO          │
│ IDENTIFICADO │    │ PROBLEMA    │    │ (não respondeu)   │
├──────────────┤    ├──────────────┤    ├──────────────────┤
│              │    │              │    │                  │
│ NÃO atualiza │    │ NÃO atualiza │    │ NÃO interpreta   │
│ referência   │    │ referência   │    │ como NÃO         │
│              │    │ automaticam. │    │                  │
│ Registar     │    │              │    │ Mantém PENDENTE_ │
│ motivo       │    │ Registar     │    │ DE_RESPOSTA      │
│              │    │ explicação   │    │                  │
│ Se AVARIA:   │    │              │    │ Notificar Chefe  │
│ ├─ Resolver  │    │ Status:      │    │ após 5 min       │
│ │  sozinho   │    │ PENDENTE_   │    │                  │
│ └─ Chamar    │    │ DE_ANÁLISE   │    │                  │
│    Mantimento│    │              │    │                  │
│              │    │ Aguarda      │    │                  │
│ Status:      │    │ validação    │    │                  │
│ EXCLUÍDA_DA_ │    │ humana       │    │                  │
│ REFERÊNCIA   │    │              │    │                  │
│              │    │              │    │                  │
└──────┬───────┘    └──────┬───────┘    └────────┬─────────┘
       │                     │                      │
       └─────────────────────┼──────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  VALIDAÇÃO HUMANA (Chefe de Fábrica ou OWNER)                  │
│                                                                 │
│  PENDENTE_DE_ANÁLISE → VALIDADA_COMO_NORMAL                   │
│                      → EXCLUÍDA_DA_REFERÊNCIA                 │
│                                                                 │
│  Só amostras VALIDADA_COMO_NORMAL atualizam a referência        │
└──────────────────────────┬──────────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  HISTÓRICO E INTELIGÊNCIA DE PRODUÇÃO                          │
│                                                                 │
│  Todas as ocorrências preservadas (inclusive excluídas)         │
│  Só ciclos válidos atualizam o máximo histórico                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Proteção Contra Contaminação da Referência

### Regra de atualização

```
Para atualizar o máximo histórico, TODAS as condições devem ser verdadeiras:

✅ Peça concluída (ciclo completo)
✅ Ciclo classificado como válido
✅ Condições normais confirmadas (sem avaria, sem paragem intencional)
✅ Validado por Chefe de Fábrica ou OWNER (se veio de anomalia sem avaria)
✅ Tempo superior ao máximo anterior (só atualiza se for novo recorde)

Se qualquer condição falhar → NÃO atualiza
```

### Fórmula do limite

```
T_limite = T_máximo_válido × 3

Onde:
  T_máximo_válido = maior tempo de ciclo válido já registrado
  × 3 = tolerância de duas vezes o máximo

Exemplo:
  Máximo válido: 5 minutos
  Limite: 5 × 3 = 15 minutos
  Peça atual: 21 minutos → ANOMALIA
```

### Referência contextualizada

Não existe um único máximo para todas as peças. A referência considera:

| Dimensão | Exemplo |
|---|---|
| Robô | Robô 1 vs Robô 2 — tempos diferentes |
| Peça | ALSINA vs CONTENEDOR — tempos diferentes |
| Programa e versão | V1 vs V2 — tempos diferentes |
| Configuração do processo | Parâmetros de solda diferentes |

**Chave de referência:**
```
Factory + Robot + Piece + Program Version + Process Config
```

---

## 7. Proteção Contra Bloqueio do Operador

### A pergunta NÃO bloqueia o trabalho

| Situação | Comportamento |
|---|---|
| Operário responde imediatamente | Fluxo normal |
| Operário ignora e continua trabalhando | Notificação fica visível, não bloqueia |
| Operário não responde em 5 min | Notificar Chefe de Fábrica |
| Operário nunca responde | Ocorrência fica PENDENTE_DE_RESPOSTA, não fecha sozinha |

**Regra:** silêncio do operador **nunca** equivale a "não houve problema".

---

## 8. Proteção Contra Duplicação no Mantimento

### Integração sem duplicar

```
Cenário 1: Operário para a máquina manualmente (Modo Robô Parado)
    ↓
Escolhe "Avaria" → "Chamar manutenção"
    ↓
Cria pedido no Mantimento
    ↓
Detecção automática identifica a MESMA situação
    ↓
NÃO cria segundo pedido
    ↓
Associa ao pedido existente (correlation_id)

Cenário 2: Detecção automática dispara primeiro
    ↓
Operário responde "SIM, avaria" → "Chamar manutenção"
    ↓
Cria pedido no Mantimento
    ↓
Se operário depois parar a máquina manualmente
    ↓
Sistema detecta que já existe pedido aberto
    ↓
NÃO duplica, associa ao existente
```

**Regra:** uma situação = um pedido de manutenção. Sempre.

---

## 9. Estados da Ocorrência

```
PENDENTE_DE_RESPOSTA
    ├──→ EXCLUÍDA_DA_REFERÊNCIA (respondeu SIM, houve problema)
    ├──→ PENDENTE_DE_ANÁLISE (respondeu NÃO, sem problema identificado)
    └──→ PENDENTE_DE_RESPOSTA (silêncio — não muda sozinho)

PENDENTE_DE_ANÁLISE
    ├──→ VALIDADA_COMO_NORMAL (Chefe/OWNER valida — pode entrar na referência)
    └──→ EXCLUÍDA_DA_REFERÊNCIA (Chefe/OWNER exclui — não altera referência)

EXCLUÍDA_DA_REFERÊNCIA → fechada (histórico preservado)

VALIDADA_COMO_NORMAL → atualiza referência se for novo máximo → fechada
```

---

## 10. Visibilidade — OWNER e Chefe de Fábrica

**Todas as ocorrências ficam disponíveis para os dois responsáveis, independentemente da resposta do operador.**

| Informação | Registro |
|---|---|
| Robô e mesa | Identificação |
| Peça e programa | Contexto de produção |
| Tempo máximo histórico | Referência anterior |
| Tempo da ocorrência | Duração observada |
| Operador | Quem respondeu |
| Resposta | Sim, não, ou silêncio |
| Motivo | Explicação selecionada |
| Manutenção | Solicitada ou não |
| Resolução | Quem resolveu e como |
| Duração da paragem | Tempo total |
| Validação | Quem validou e quando |
| Histórico | Datas e alterações |

**Também recebem avisos das avarias registradas no Modo Robô Parado**, mesmo quando não foram originadas por detecção automática de anomalia.

---

## 11. Veredito da Revisão Técnica

| Aspecto | Status |
|---|---|
| Conceito funcional | ✅ Aprovado |
| Separação detecção vs classificação | ✅ Aprovado |
| Proteção contra alertas duplicados | ✅ Aplicada |
| Três estados de validação | ✅ Aplicada |
| Definição técnica do relógio | ✅ Aplicada |
| Referência contextualizada | ✅ Aplicada |
| Proteção contra contaminação | ✅ Aplicada |
| Não bloquear operador | ✅ Aplicada |
| Integração sem duplicação | ✅ Aplicada |
| Terminologia uniformizada | ✅ Aplicada |

**Recomendação final:** não adicionar mais funcionalidades agora. Fechar estes detalhes e garantir que catálogo de features, schema SQL, permissões e testes respeitam exatamente as mesmas regras.

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
