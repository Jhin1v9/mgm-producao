# INDUSTRIAL-INTEGRATION-SPEC.md — Especificação de Integração Industrial

> **Status:** EM VALIDAÇÃO — interfaces pendentes de confirmação
> **Última atualização:** 2026-12-22
> **Princípio:** Não presumir capacidades. Validar antes de implementar.

---

## 1. Arquitetura lógica (proposta)

```
┌─────────────────────────────────────────┐
│  FANUC R-30iB (Robô 1)                  │
│  ├─ Programa em execução                │
│  ├─ Estado do robô (auto/manual/erro)   │
│  ├─ Alarmes e códigos de erro           │
│  ├─ Sinais de ciclo (start/end)         │
│  └─ Posição atual (se disponível)       │
│                    │                     │
│         [Interface a confirmar]           │
│                    │                     │
├─────────────────────────────────────────┤
│  Fronius TPS 4000 + VR 7000 CMT         │
│  ├─ Estado de solda (arco ligado)       │
│  ├─ Parâmetros (corrente, tensão)       │
│  ├─ Velocidade de arame                 │
│  ├─ Falhas de processo                  │
│  └─ Schedule ativo                      │
│                    │                     │
│         [Interface a confirmar]           │
│                    │                     │
├─────────────────────────────────────────┤
│  Gateway Industrial Local               │
│  ├─ Adaptador FANUC (driver)            │
│  ├─ Adaptador Fronius (driver)          │
│  ├─ Normalização de dados               │
│  ├─ Buffer local (offline-first)      │
│  └─ Envio para TASUKETE                 │
│                    │                     │
├─────────────────────────────────────────┤
│  TASUKETE — Industrial Data Service     │
│  ├─ Eventos de produção                 │
│  ├─ Histórico de qualidade              │
│  ├─ Dados para Luna AI                  │
│  └─ Dashboards em tempo real            │
└─────────────────────────────────────────┘
```

---

## 2. Interfaces FANUC — status de validação

### 2.1 Robô 1: M-20iA/20M

| Controlador provável | R-30iA ou R-30iB |
|---|---|
| Interfaces possíveis | Socket Messaging, EtherNet/IP, FTP, I/O |
| Status | ⏳ Confirmar controlador e opções instaladas |

### 2.2 Robô 2: R-2000iA/165F — ✅ Controlador R-J3iB CONFIRMADO

| Controlador | **R-J3iB** |
|---|---|
| Confirmação | ✅ Owner confirmou 2026-12-22 |
| Interfaces possíveis | [Limitadas — verificar opções específicas do R-J3iB] |
| Status | ⏳ Verificar opções de comunicação instaladas |

**Nota técnica:** R-J3iB é geração anterior ao R-30iB. Opções de comunicação podem incluir:
- HSSB (High Speed Serial Bus)
- Ethernet (se opção instalada)
- I/O físico (mais provável como fallback)

### 2.3 Opções possíveis (não confirmadas)

| Interface | Protocolo | Uso | Status |
|---|---|---|---|
| Socket Messaging | TCP/IP | Leitura de dados, comandos | ⏳ Verificar opção R648 |
| EtherNet/IP | Ethernet/IP | I/O industrial, dados | ⏳ Verificar opção R834 |
| FTP | TCP/IP | Transferência de arquivos | ⏳ Verificar disponibilidade |
| PC Interface | Proprietário | Comunicação com PC | ⏳ Verificar opção |
| SNPX | Proprietário | Comunicação FANUC | ⏳ Verificar opção |
| I/O Digital | Físico | Sinais de ciclo simples | ⏳ Mapear I/O disponível |

### 2.2 O que NÃO usar

| Interface | Por quê |
|---|---|
| FOCAS | É para CNC FANUC, não robôs R-30iB |
| Teach Pendant como API | Interface humana, não máquina |
| RCU 5000i como API | É controle remoto Fronius, não robô |

### 2.3 Dados prioritários a coletar

| Prioridade | Dado | Fonte | Uso no TASUKETE |
|---|---|---|---|
| 🔴 P0 | Programa em execução | FANUC | Vincular ocorrência ao programa |
| 🔴 P0 | Ciclo iniciado / terminado | FANUC ou I/O | Contagem automática de peças |
| 🔴 P0 | Estado do robô (auto/manual/erro) | FANUC | Dashboard tempo real |
| 🟡 P1 | Código de alarme | FANUC | Log de erros |
| 🟡 P1 | Arco iniciado / terminado | FANUC ou Fronius | Validação de ciclo de solda |
| 🟡 P1 | Corrente de solda | Fronius | Análise de qualidade |
| 🟢 P2 | Tensão de solda | Fronius | Análise de qualidade |
| 🟢 P2 | Velocidade de arame | Fronius | Análise de qualidade |
| 🟢 P2 | Posição do robô | FANUC | Visualização 3D (futuro) |

---

## 3. Interfaces Fronius — status de validação

### 3.1 Opções possíveis (não confirmadas)

| Interface | Protocolo | Uso | Status |
|---|---|---|---|
| LocalNet | Proprietário Fronius | Comunicação com RCU | ⏳ Confirmar versão |
| DeviceNet | Fieldbus | I/O industrial | ⏳ Verificar opção |
| Profibus | Fieldbus | I/O industrial | ⏳ Verificar opção |
| Ethernet | TCP/IP | Dados de processo | ⏳ Verificar opção |
| Sinais analógicos | 4-20mA / 0-10V | Corrente, tensão | ⏳ Verificar disponibilidade |

### 3.2 Dados prioritários a coletar

| Prioridade | Dado | Uso |
|---|---|---|
| 🔴 P0 | Arco ligado / desligado | Validação de ciclo |
| 🟡 P1 | Corrente de solda | Análise de qualidade |
| 🟡 P1 | Falha de processo | Log de erros |
| 🟢 P2 | Tensão de solda | Análise de qualidade |
| 🟢 P2 | Velocidade de arame | Análise de qualidade |
| 🟢 P2 | Schedule ativo | Vincular a ocorrência |

---

## 4. Sinais de I/O (fallback se comunicação não disponível)

Se nenhuma interface de comunicação estiver disponível, usar sinais físicos de I/O:

| Sinal | Origem | Uso |
|---|---|---|
| Ciclo iniciado | FANUC (output) | Contagem de peças |
| Ciclo terminado | FANUC (output) | Contagem de peças |
| Arco iniciado | Fronius (output) | Validação de solda |
| Arco terminado | Fronius (output) | Validação de solda |
| Robô em erro | FANUC (output) | Log de erros |

**Vantagem:** Simples, confiável, não depende de opções de software.
**Desvantagem:** Dados limitados (sem parâmetros de solda).

---

## 5. Testes de comunicação pendentes

| # | Teste | Método | Responsável | Status |
|---|---|---|---|---|
| 1 | Ping no IP do R-30iB | `ping [IP]` | Dev | ⏳ |
| 2 | Porta FTP aberta? | `telnet [IP] 21` | Dev | ⏳ |
| 3 | Socket Messaging responde? | Script Python TCP | Dev | ⏳ |
| 4 | EtherNet/IP descobre dispositivo? | Scanner EtherNet/IP | Dev | ⏳ |
| 5 | Fronius responde em LocalNet? | Software Fronius | Técnico | ⏳ |
| 6 | I/O físico mapeado? | Multímetro + documentação | Técnico | ⏳ |

---

## 6. Adaptadores a desenvolver (após validação)

| Adaptador | Robô/Equipamento | Interface | Linguagem | Status |
|---|---|---|---|---|
| `fanuc-robot1-adapter` | M-20iA/20M | A definir | Python/Node | ⏳ Bloqueado por validação |
| `fanuc-robot2-adapter` | R-2000iA/165F | A definir | Python/Node | ⏳ Bloqueado por validação |
| `fronius-tps4000-adapter` | TPS 4000 + VR 7000 | A definir | Python/Node | ⏳ Bloqueado por validação |
| `io-fallback-adapter` | Ambos robôs | I/O físico | Python/Node | ⏳ Requer mapeamento de I/O |

---

## 7. Decisões de arquitetura (após validação)

| Decisão | Opções | Critério |
|---|---|---|
| Protocolo FANUC | Socket Messaging / EtherNet/IP / I/O | O que estiver disponível |
| Protocolo Fronius | LocalNet / DeviceNet / I/O | O que estiver disponível |
| Gateway local | PC industrial / Raspberry Pi / Edge device | Custo zero + confiabilidade |
| Buffer offline | SQLite / arquivo local | Resiliência a queda de rede |

---

## 8. Princípios inegociáveis

| # | Princípio |
|---|---|
| 1 | Não presumir interface sem validar fisicamente |
| 2 | Não usar FOCAS para robôs (é para CNC) |
| 3 | Separar dados FANUC (robô) de Fronius (solda) |
| 4 | Ter fallback de I/O físico se comunicação falhar |
| 5 | Gateway local com buffer offline-first |
| 6 | Documentar exatamente o que foi validado vs presumido |

---

## 9. Próximos passos

1. Owner confirma: quantos robôs ARC Mate 120iC vs R-2000iA?
2. Owner fotografa: etiquetas de todos os controladores e fontes
3. Técnico verifica: opções de comunicação instaladas no R-30iB
4. Dev testa: conectividade TCP/IP, FTP, Socket Messaging
5. Documentar: interfaces confirmadas vs interfaces possíveis
6. Implementar: adaptador para interface confirmada
