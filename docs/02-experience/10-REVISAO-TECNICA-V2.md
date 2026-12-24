# 10-REVISAO-TECNICA-V2.md — Revisão Técnica das Funcionalidades de Manutenção e Anomalia

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-23 (2)
> **Origem:** Análise técnica profunda das funcionalidades 08-MANTIMENTO e 09-DETECCAO-ANOMALIA
> **Princípio:** O TASUKETE começa manual mas deve estar pronto para dados automáticos dos robôs no futuro

---

## 1. Modo Rolê Mantimento — Melhorias

### 1.1 Classificação inteligente de solicitações

Nem todos os pedidos são iguais. Cada solicitação deve ter categoria e prioridade:

| Categoria | Exemplo | Prioridade inicial |
|---|---|---|
| **Avaria** | Robô não funciona | Alta |
| **Segurança** | Proteção ou interbloqueio | **Crítica** |
| **Soldadura** | Fonte não inicia arco | Alta |
| **Material** | Falta de material | Normal |
| **Utillaje** | Peça não encaixa corretamente | Normal |
| **Qualidade** | Problema recorrente de soldadura | Alta |
| **Dúvida** | Operador precisa de orientação | Normal |

**Regra de segurança:** ocorrência de segurança segue o procedimento da fábrica. O TASUKETE **não substitui** circuitos de segurança, **não autoriza** contornar proteções, **não incentiva** trabalhar em condição insegura.

A prioridade pode ser ajustada pelo responsável autorizado.

### 1.2 Estados mais completos

Fluxo atual: `pending → accepted → resolved | ignored`

Fluxo proposto:

```
PENDING → ACCEPTED → IN_PROGRESS → WAITING → RESOLVED → CLOSED
                ↓           ↓
            CANCELLED   (volta pra IN_PROGRESS)
            (motivo obrigatório)
```

| Estado | Significado |
|---|---|
| **PENDING** | Pedido criado, ninguém assumiu |
| **ACCEPTED** | Responsável assumiu a ocorrência |
| **IN_PROGRESS** | Intervenção efetivamente iniciada |
| **WAITING** | Aguardando peça, material, autorização ou recurso |
| **RESOLVED** | Problema resolvido, com descrição da solução |
| **CLOSED** | Encerrada após validação ou regra de fecho |
| **CANCELLED** | Cancelada com motivo obrigatório e histórico preservado |

**Por quê:** distinguir quem **aceitou** de quem **realmente começou a reparar**. Tempo de espera não conta como trabalho técnico ativo.

### 1.3 Histórico técnico do equipamento

Cada robô, mesa e equipamento acumula histórico próprio de manutenção.

**Exemplo — Robô 2:**

| Métrica | Valor (ilustrativo) |
|---|---|
| Total de ocorrências | 12 |
| Soldadura | 4 |
| Posicionamento/utillaje | 3 |
| Elétricas | 2 |
| Outras | 3 |

**Futuro:** a Luna AI identifica equipamentos com ocorrências repetidas e sugere inspeção preventiva — **sem declarar causa técnica sem evidências**.

### 1.4 Melhorias adicionais

- [ ] Atribuir ocorrência a técnico específico
- [ ] Transferir para outro responsável
- [ ] Comentários e fotos durante a intervenção
- [ ] Registrar peças de substituição utilizadas
- [ ] **Causa identificada** e **solução aplicada** registradas separadamente
- [ ] Reabrir ocorrência
- [ ] Associar ocorrências repetidas à mesma família de problema
- [ ] Mostrar ao operador se alguém já está tratando do pedido
- [ ] Indicadores de tempo de resposta e tempo de reparação
- [ ] Períodos de espera registrados separadamente do trabalho técnico

---

## 2. Detecção de Parada Inusual — Análise Profunda

### 2.1 Aprendizagem individual por peça, robô E configuração

A referência não deve ser só por peça e robô. Deve considerar a **configuração real do processo**:

| Peça | Robô | Programa/versão | Tempo de referência |
|---|---|---|---|
| Suporte A | Robô 1 | V1 | 4 min |
| Suporte A | Robô 2 | V1 | 7 min |
| Suporte A | Robô 1 | V2 | 5 min |
| Suporte B | Robô 1 | V1 | 9 min |

*Valores ilustrativos.*

**Chave de referência:**
```
Factory + Robot + Piece + Program Version + Process Configuration
```

Na fase manual (sem programa identificado), usar referência **provisória** por peça e robô, deixando explícito o **nível de confiança**.

### 2.2 Não usar apenas a média

A média pode ser distorcida por outliers.

**Exemplo:** média = 4 min, mas mediana = 3 min.

**Recomendação:**
- **Mediana** como referência inicial
- Guardar mínimo, máximo e dispersão
- Identificar ciclos anormalmente longos
- **Não excluir** ciclos longos automaticamente — podem revelar problema real
- Permitir **revisão da referência** pelo Chefe de Fábrica ou responsável autorizado

### 2.3 Separar ciclo produtivo de intervalo entre peças

**Ponto crítico:** o tempo entre duas peças concluídas **não é** o tempo de ciclo do robô.

O intervalo pode incluir:
- Retirada da peça
- Colocação de material
- Preparação de utillaje
- Inspeção de qualidade
- Troca de referência
- Tempo de soldadura
- Espera do operador

**Dois indicadores distintos:**

| Indicador | Definição |
|---|---|
| **Tempo de ciclo produtivo** | Início → conclusão de uma peça (quando ambos são conhecidos) |
| **Intervalo entre peças** | Conclusão de uma peça → conclusão da seguinte |

Na fase manual, medimos o **intervalo entre peças** — mas não devemos apresentá-lo como tempo puro de ciclo do robô.

### 2.4 Regra de detecção — oficial (decisão owner 2026-12-24)

> **Referência oficial:** `docs/02-experience/FLUXO-ANOMALIA.md`
> **Fórmula aprovada:** `T_limite = T_máximo_válido × 3`

**NÃO usar tolerância fixa de 15 minutos.** O limite é proporcional ao tempo da peça.

| Etapa | Regra | Ação |
|---|---|---|
| **Normal** | `T_individual ≤ T_limite` | Sem alerta |
| **Anomalia** | `T_individual > T_limite` | Notificar OWNER + CHEFE_FABRICA |
| **Crítica** | Paragem prolongada ou motivo crítico | Escalonamento imediato |

**Cálculo do limite:**
```
T_máximo_válido = maior tempo de ciclo válido já registrado
T_limite = T_máximo_válido × 3
```

Exemplo com T_máximo_válido = 5 min:
- T_limite = 5 × 3 = 15 min
- 15 min → **não dispara** (igual, não maior)
- 16 min → dispara anomalia

**Atualização da referência:** apenas quando surge um **novo máximo válido** (tempo superior ao anterior).

### 2.5 Aprendizagem em 3 etapas

> **Nota importante:** Esta seção descreve métricas estatísticas para análise. A **detecção de anomalia** usa exclusivamente: `T_limite = T_máximo_válido × 3`.

| Etapa | Nome | O que acontece |
|---|---|---|
| **1** | Referência provisória | Primeiras 10 peças válidas. **T_máximo_válido** estabelecido. Referência marcada como provisória. |
| **2** | Referência estabilizada | Acumula mais ciclos, analisa dispersão (mediana, percentis), identifica variações. **Métricas estatísticas apenas — não determinam T_limite.** |
| **3** | Aprendizagem contínua | **T_máximo_válido** só atualiza quando surge um **novo máximo válido e aprovado**. Preserva versões anteriores. |

**Regras obrigatórias (decisão owner 2026-12-24):**
- Mediana, dispersão e percentis são **métricas estatísticas independentes**. **NUNCA** determinam nem atualizam o limite de anomalia.
- **T_máximo_válido** só atualiza quando surge um ciclo:
  1. **Válido** (sem avaria, parada intencional, falta de material)
  2. **Aprovado** (validado por humano — Chefe/Owner)
  3. **Superior ao máximo histórico anterior**
- Ciclos inválidos ou não aprovados **não entram** no cálculo.
- Fórmula permanece exclusivamente: `T_limite = T_máximo_válido × 3`.
- Primeiras 10 peças estabelecem referência provisória, mas **não introduzem fórmula alternativa baseada na mediana**.

**Regra de ouro:** se uma máquina começar a demorar mais por causa de um defeito, **não queremos que o sistema aprenda que o desempenho degradado é o novo normal**. A atualização do **T_máximo_válido** só ocorre com ciclos válidos, aprovados e superiores ao anterior.

### 2.6 Pergunta ao operador — com contexto

Opções ampliadas:

| Opção | Quando usar |
|---|---|
| Avaria no robô ou equipamento | Robô não funciona, algo quebrou |
| Problema na soldadura | Arco não inicia, solda defeituosa |
| Falta de material | Material acabando ou esgotado |
| Troca ou preparação de peça | Mudando de peça, preparando utillaje |
| Problema de utillaje | Peça não encaixa, utillaje solto |
| Controle de qualidade ou retrabalho | Inspecionando, reparando peça |
| Parada planeada | Pausa programada, almoço, fim de turno |
| Ainda estou a trabalhar na peça | Peça em andamento, não parou |
| Já voltei a produzir | Já registrou a próxima peça |
| Não sei / preciso de ajuda | Não sabe o que aconteceu |
| Outro | Texto livre |

**Regras:**
- Não obrigar o operador a escolher causa técnica quando não sabe
- Permitir **corrigir a resposta posteriormente** sem apagar a original
- Registrar **quem respondeu, quando e o que mudou**

### 2.7 Três níveis de monitorização

| Nível | O que monitora |
|---|---|
| **Robô** | Atividade de produção associada ao robô |
| **Mesa** | Atividade da estação, incluindo preparação e intervenção humana |
| **Produção** | Estado geral da ordem ou sessão |

Na fase manual, o sistema só sabe o que o operador registra. Deve identificar a fonte como **manual** — não fingir que monitora o controlador FANUC diretamente.


---

## 2A. Dois Contadores — Lógica Refinada do Owner

### O conceito

Dois contadores independentes, mas relacionados:

| Contador | O que mede | Exemplo |
|---|---|---|
| **Contador individual da peça** | Tempo real de cada peça, do início da produção até a conclusão | 04:32 |
| **Contador geral de referência** | Aprende com os tempos das peças concluídas e atualiza continuamente o tempo esperado | 05:18 |

```
Comparação:
  Tempo individual:  04:32
  Tempo geral:       05:18
  Status:            Dentro do esperado ✅
```

*Números ilustrativos.*

### Como funciona na prática

Robô 1 produzindo a mesma peça:

| Peça | Tempo individual | Referência atualizada |
|---|---|---|
| 1 | 5 min | 5 min |
| 2 | 6 min | 5.5 min |
| 3 | 4 min | 5 min |
| 4 | 7 min | 5.5 min |
| 5 | 5 min | 5.4 min |

O contador geral atualiza **depois de cada peça válida**. Não precisa programar previamente que a peça demora 5 minutos — **o sistema aprende com a realidade**.

### Detecção de demora anormal

```
T_individual > T_geral + tolerância

Exemplo:
  Referência geral:  5 minutos
  Tolerância:        15 minutos
  Limite:            20 minutos
  Peça atual:        21 minutos

  → ANOMALIA IDENTIFICADA
  → TASUKETE pergunta ao operador o que aconteceu
```

### Referência adaptativa (preferida)

O contador geral **não substitui** o valor anterior pelo último tempo individual — isso faria a referência oscilar demais.

**Fórmula:**
```
R_n = Mediana(T_{n-9}, ..., T_n)
```

Usa os **últimos 10 tempos válidos**, atualizando a referência sempre que chega uma nova peça.

**Referências separadas por:**
- Robô
- Peça
- Programa e versão (quando conhecidos)
- Configuração do processo

Se o operador mudar de peça, o contador geral passa para a referência daquela peça e daquele robô.

### Dois relógios, sem misturar

| Relógio | Começa | Termina |
|---|---|---|
| **Tempo de produção da peça** | Quando a produção da peça começa | Quando a peça termina |
| **Tempo de espera entre peças** | Quando uma peça termina | Quando a próxima começa |

Uma peça pode demorar 5 minutos a fabricar, mas o operador pode levar mais 10 minutos preparando a próxima. **Os 10 minutos de preparação não contaminam o tempo de fabricação.**

### Regra de ouro — atualização da referência

> **A referência de tempo só pode ser atualizada por uma peça concluída em condições normais de produção.**

**Não atualizar por:**
- Avaria
- Paragem intencional
- Falta de material
- Intervenção de manutenção
- Interrupção ou ciclo incompleto

### Se operador disser que não houve problema

O registro **continua a existir**. Não se apaga a anomalia só porque o operador respondeu que não.

**Duas fontes de informação relacionadas, mas independentes:**

| Fonte | O que faz |
|---|---|
| **Inteligência de produção** | Aprende os tempos reais e identifica desvios |
| **Gestão de ocorrências** | Registra explicações, avarias, paragens, intervenções e tempos de resolução |

Isso permite ao OWNER e Chefe de Fábrica perceber **não apenas quanto se produziu, mas também por que razão a produção demorou, quem foi chamado e quanto tempo a fábrica perdeu em cada ocorrência.**

---

## 2B. Fluxo de Detecção — Passo a Passo

### Passo 1: Sistema detecta anomalia

```
Maior tempo histórico:     5 minutos
Tolerância dinâmica:      10 minutos
Limite de anomalia:       15 minutos
Peça atual:               21 minutos → ULTRAPASSOU
```

**Tela do operador:**

```
┌─────────────────────────┐
│  ⚠️ POSSÍVEL ANOMALIA   │
│     DE PRODUÇÃO         │
├─────────────────────────┤
│                         │
│  O tempo desta peça     │
│  ultrapassou o limite   │
│  habitual.              │
│                         │
│  Tempo da peça: 21 min  │
│  Tempo normal:  2-5 min │
│                         │
│  Aconteceu alguma       │
│  coisa? Existe algum    │
│  problema?              │
│                         │
│  [SIM, ACONTECEU ALGO]  │
│  [NÃO, SEM PROBLEMA]    │
│                         │
└─────────────────────────┘
```

### Passo 2A: Se responder SIM

O sistema **não usa** aquele tempo para aumentar o máximo histórico.

**Operador identifica a situação:**

| Opção | Descrição |
|---|---|
| Avaria do robô | Robô não funciona, algo quebrou |
| Problema na soldadura | Arco não inicia, solda defeituosa |
| Falta de material | Material acabando ou esgotado |
| Troca ou preparação de peça | Mudando de peça, preparando utillaje |
| Paragem intencional | Pausa programada |
| Problema de equipamento | Utillaje, fixação, posicionamento |
| Outro motivo | Texto livre |

**Se selecionar AVARIA, aparecem duas opções:**

```
┌─────────────────────────┐
│  🔧 COMO PRETENDE       │
│     RESOLVER?           │
├─────────────────────────┤
│                         │
│  [🔧 RESOLVER SOZINHO]  │
│  Operador assume a      │
│  resolução e registra   │
│  o resultado            │
│                         │
│  [📞 CHAMAR MANUTENÇÃO] │
│  Cria pedido no Modo    │
│  Mantimento com o       │
│  contexto da ocorrência │
│                         │
└─────────────────────────┘
```

**Atenção:** escolher "resolver sozinho" **não significa** que o operador pode intervir em sistemas para os quais não está autorizado. As regras de segurança da fábrica continuam a prevalecer.

### Passo 2B: Se responder NÃO

O sistema **não assume** que está tudo bem e **não altera** automaticamente o máximo histórico.

Pergunta o motivo do tempo excedido e registra como **anomalia sem avaria identificada**.

Isso é importante porque pode existir uma anomalia de produção **sem existir uma avaria técnica**.

### Passo 3: Visibilidade para OWNER e Chefe de Fábrica

Todas as ocorrências ficam disponíveis para os dois responsáveis, **independentemente da resposta do operador**.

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

**Também devem receber avisos das avarias registradas no Modo Robô Parado**, mesmo quando não foram originadas por detecção automática de anomalia.

---

## 2C. Decisão Confirmada — Referência Adaptativa

| Opção | Descrição | Status |
|---|---|---|
| A — Referência móvel | Últimos 10 tempos, recalcula continuamente | ❌ Não escolhida |
| B — Histórico acumulado | Todas as peças desde o início | ❌ Não escolhida |
| **C — Referência adaptativa** | Aprende com histórico, dá mais peso aos tempos recentes | ✅ **PREFERIDA** |

**Razão:** o TASUKETE acompanha a evolução real da produção sem ficar preso aos primeiros tempos aprendidos.

---

## 3. Integração entre Mantimento e Anomalia

As duas funcionalidades **compartilham informações** mas **não são a mesma coisa**.

```
Produção registrada
    ↓
Motor de detecção de anomalias
    ↓
Compara intervalo com referência aprendida
    ↓
    ┌─────────────┬──────────────┐
    ▼             ▼              ▼
 Pré-alerta    Anomalia       Crítica
    ↓             ↓              ↓
 Pergunta     Notifica       Notifica
 operador    responsáveis   Chefe imediato
    ↓             ↓              ↓
    └─────────────┴──────────────┘
                  ↓
         Precisa de assistência?
                  ↓ sim
         Encaminha pro Mantimento
                  ↓
         Intervenção e recuperação
         (responsável, solução, tempos)
```

### Regra anti-duplicação

Se já existir solicitação de manutenção **aberta** para a mesma ocorrência, a detecção de anomalia **não cria outra**. Atualiza a existente com:
- Tempo adicional sem produção
- Nova informação do operador
- Mudança de gravidade
- Registro de recuperação

---

## 4. Novas Métricas

| Indicador | O que mede |
|---|---|
| **MTTA** | Tempo médio até alguém aceitar a solicitação |
| **MTTR** | Tempo médio de reparação (definição consistente) |
| **Downtime** | Tempo total de indisponibilidade |
| **Reincidência** | Problemas que voltam a acontecer |
| **Taxa de resolução** | Ocorrências resolvidas no período |
| **Tempo de espera** | Tempo parado aguardando recursos |
| **Anomalias confirmadas** | Paragens que ultrapassaram limiar |
| **Falsos alertas** | Alertas sem paragem real confirmada |
| **Disponibilidade** | Tempo disponível face ao tempo planeado |

**Observação:** MTTR pode significar reparação ou resolução — o TASUKETE deve definir claramente o que mede. **Não misturar tempo de espera com trabalho técnico.**

**OEE não deve ser calculado** apenas com base em intervalos entre registos manuais. Precisa de tempos planeados, estados operacionais e critérios consistentes.

---

## 5. Melhorias na Base de Dados

### Estrutura proposta

| Tabela | Responsabilidade |
|---|---|
| `piece_anomaly_config` | Configurações e limites por contexto |
| `piece_cycle_observations` | Ciclos e intervalos observados |
| `anomaly_baselines` | Referências aprendidas e versões |
| `anomaly_alerts` | Alertas detectados |
| `anomaly_responses` | Respostas e justificações do operador |
| `maintenance_requests` | Solicitações de manutenção |
| `maintenance_interventions` | Intervenções técnicas e resultados |

### Por que separar respostas de alertas?

Um alerta pode:
- Existir sem resposta
- Ter várias atualizações
- Receber correção posterior

**Não perder o histórico** quando o operador altera a explicação.

### Campos obrigatórios em todos os eventos

```sql
source VARCHAR(20) NOT NULL,           -- 'manual', 'automatic', 'system'
created_at TIMESTAMPTZ NOT NULL,
recorded_at TIMESTAMPTZ NOT NULL,       -- quando foi efetivamente gravado
robot_id UUID,
table_id UUID,
piece_id UUID,
session_id UUID,
program_version_id UUID,               -- quando disponível
correlation_id UUID,                   -- relacionar ocorrências
changed_by UUID,                       -- quem fez a alteração
```

Essencial para a futura integração com controladores FANUC.

---

## 6. Painel de Situação da Fábrica

Com as duas funcionalidades, surge uma terceira: **painel de situação em tempo real**.

```
┌─────────────────────────────────────────────────────────┐
│  SITUAÇÃO DA FÁBRICA — AGORA                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  A produzir: 2    Parados: 1    Manutenção: 2    Anomalias: 1 │
│                                                         │
│  ESTADO POR ROBÔ                                        │
│  ┌────────┐ ┌────────┐ ┌────────┐                      │
│  │ Robô 1 │ │ Robô 2 │ │ Robô 3 │                      │
│  │   ✅   │ │   🔴   │ │   ⬜   │                      │
│  │Produção│ │Paragem │ │  N/D   │                      │
│  │ALSINA  │ │CONTEN. │ │        │                      │
│  │14:32   │ │13:15   │ │        │                      │
│  └────────┘ └────────┘ └────────┘                      │
│                                                         │
│  ÚLTIMA PEÇA POR MESA                                   │
│  Mesa 01: 14:32 (21 min) — ALSINA — Léo               │
│  Mesa 02: 14:20 (5 min)  — PORTON  — Felipe            │
│  Mesa 03: 13:15 (1h 38m) — CONTEN. — Carlos 🔴        │
│                                                         │
│  MANUTENÇÃO ABERTA                                      │
│  🔴 Mesa 03 · Material acabando · Carlos · 13:18      │
│  🟡 Mesa 01 · Aguardando peça · Léo · 14:55           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Futuro:** quando FANUC estiver integrado, parte dos estados será preenchida automaticamente.

---

## 7. Prioridades de Implementação

| Prioridade | Melhoria |
|---|---|
| **P0** | Corrigir limiares e separar ciclo de intervalo entre peças |
| **P0** | Aprendizagem individual por peça e robô |
| **P0** | Distinguir paragem, pausa planeada e troca de peça |
| **P0** | Histórico auditável e proteção contra duplicações |
| **P1** | Estados completos de manutenção |
| **P1** | Referência estatística robusta e aprendizagem contínua |
| **P1** | Escalonamento inteligente de alertas |
| **P1** | Painel geral da fábrica |
| **P2** | Análise de reincidências pela Luna AI |
| **P2** | Integração automática FANUC e Fronius |

---

## 8. Ideias para o Futuro

### A. Previsão de manutenção preventiva

Robô 2 apresenta repetidamente o mesmo tipo de ocorrência → Luna AI identifica tendência e sugere inspeção.

### B. Detecção de degradação gradual

Não esperar a máquina parar. Se os tempos de produção aumentam progressivamente, o sistema detecta deterioração do desempenho.

### C. Análise de causa recorrente

Cruzar manutenção, qualidade e produção. Se uma peça apresenta retrabalho e surgem ocorrências na fonte de soldadura simultaneamente, o sistema indica possível relação para investigação — **nunca afirma causalidade sem confirmação técnica**.

---

## 9. Regra Fundamental

> **O TASUKETE nunca deve penalizar o operador automaticamente por uma parada. Os alertas servem para identificar problemas de produção, não para presumir responsabilidade individual.**

Isso mantém o foco na melhoria do processo industrial.

---

## 10. Avaliação Final

| Funcionalidade | Avaliação |
|---|---|
| Modo Rolê Mantimento | Muito relevante |
| Detecção de Parada Inusual | Muito relevante |
| Aprendizagem produtiva | Grande potencial |
| Integração com Luna AI | Evolução futura |
| Integração FANUC / Fronius | Evolução futura |

> **Não construir apenas um sistema que avisa quando a máquina está parada. Construir um sistema que compreende o contexto da produção, aprende o comportamento normal, identifica desvios, procura explicações e acompanha a resolução.**

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
