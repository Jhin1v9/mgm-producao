# INDUSTRIAL-INTEGRATION-SPEC.md — Especificação de Integração Industrial

> **Status:** VALIDAÇÃO EM PROGRESSO — interfaces confirmadas em hardware real
> **Última atualização:** 2026-12-22
> **Princípio:** Não presumir capacidades. Validar antes de implementar.

---

## 1. Inventário de hardware validado (2026-12-22)

### 1.1 Configuração confirmada

| Robô | Posição | Modelo | Controlador | Aplicação | Software |
|---|---|---|---|---|---|
| **Robô 1** | Mesa 1/2 (fixas) | R-2000iA/165F | **R-J3iB** | **Solda** | ArcTool 7D80/A1 |
| **Robô 2** | Mesa 3/4 (giratórias) | M-20iA/20M | **R-30iB** | **Solda** | ArcTool V8.23P/A3 |
| **Robô 3** | Em instalação | R-1000iA/80F | **R-30iB** | **Solda** | [Pendente] |

**Configuração física:** 1 armário de controle por robô. Todos operam **off-line** (sem conexão de rede).

### 1.2 Fontes de solda

| Item | Identificação | Status |
|---|---|---|
| Fonte principal | Fronius TPS 4000 | ✅ Confirmada |
| Unidade de alimentação | VR 7000 CMT | ✅ Confirmada |
| Controle remoto | RCU 5000i (LocalNet) | ✅ Confirmado |

---

## 2. Interfaces FANUC — status de validação

### 2.1 Robô 1: R-2000iA/165F — ✅ R-J3iB

**Version ID confirmado:**
| Item | Valor |
|---|---|
| Software | FANUC ARC Tool |
| Edition | 7D80/A1 |
| S/W Serial No. | 007003 |
| Controller ID | F00000 |
| Servo Code | V17.00S |
| Boot Monitor | V6.4000 |

**Protocolos disponíveis (confirmado em 2026-12-22):**

| Protocolo | Status | Uso TASUKETE |
|---|---|---|
| **TCP/IP** | ✅ Disponível | Rede básica |
| **Socket Messaging (SM)** | ✅ Disponível | **Comunicação tempo real** |
| **FTP** | ✅ Disponível | Transferência de arquivos |
| TELNET | ✅ Disponível | Acesso remoto |
| PPP | ✅ Disponível | Ponto a ponto |

**Configuração de rede atual:**
- Subnet Mask: 255.255.255.0
- MAC: 00:E0:E4:01:3C:29
- Hosts locais: PC (192.148.0.1), A (192.148.0.3)
- **IP do robô:** ⏳ Pendente (robô opera off-line)

**Nota:** R-J3iB é geração anterior ao R-30iB, mas **tem Socket Messaging disponível** — excelente para integração!

### 2.2 Robô 2: M-20iA/20M — ✅ R-30iB

**Version ID confirmado:**
| Item | Valor |
|---|---|
| Software | ArcTool |
| Edition | V8.23P/A3 |
| S/W Serial No. | 88150 |
| Controller ID | 2834364 |
| Servo Code | V10.01 |
| Boot Monitor | V8.30P/31 |
| Data mídia | 04/26/2017 |

**Protocolos:** ⏳ Pendente verificação (mesmo processo do Robô 1)

### 2.3 Robô 3: R-1000iA/80F — ✅ R-30iB

**Status:** ⏳ Pendente Version ID e verificação de protocolos

---

## 3. Arquitetura de integração proposta

### 3.1 Visão geral

```
┌─────────────────────────────────────────┐
│         TASUKETE (Nuvem/Supabase)       │
│         Métricas, dashboards, apps        │
└──────────────────┬──────────────────────┘
                   │ Internet
┌──────────────────┴──────────────────────┐
│      GATEWAY INDUSTRIAL (PC local)      │
│      192.168.1.100                      │
│      ├─ Socket Messaging client           │
│      ├─ FTP client                      │
│      ├─ Buffer local (SQLite)           │
│      └─ Sync com Supabase               │
└──────────────────┬──────────────────────┘
                   │ Rede local (Ethernet)
        ┌──────────┼──────────┐
        │          │          │
   ┌────┴────┐ ┌───┴────┐ ┌───┴────┐
   │ Robô 1  │ │ Robô 2 │ │ Robô 3 │
   │R-J3iB   │ │R-30iB  │ │R-30iB  │
   │192.168. │ │192.168.│ │192.168.│
   │1.10     │ │1.11    │ │1.12    │
   │Socket   │ │Socket  │ │Socket  │
   │Messaging│ │Messaging│ │Messaging│
   └─────────┘ └────────┘ └────────┘
```

### 3.2 Configuração de rede proposta

| Dispositivo | IP | Máscara | Gateway |
|---|---|---|---|
| Robô 1 (R-J3iB) | 192.168.1.10 | 255.255.255.0 | 192.168.1.1 |
| Robô 2 (R-30iB) | 192.168.1.11 | 255.255.255.0 | 192.168.1.1 |
| Robô 3 (R-30iB) | 192.168.1.12 | 255.255.255.0 | 192.168.1.1 |
| Gateway TASUKETE | 192.168.1.100 | 255.255.255.0 | 192.168.1.1 |

### 3.3 Componentes do Gateway

| Componente | Função | Tecnologia |
|---|---|---|
| Socket Messaging Client | Conexão tempo real com robôs | Python/Node.js |
| FTP Client | Transferência de programas | Python/Node.js |
| Buffer Local | Armazenamento offline | SQLite |
| Sync Service | Sincronização com Supabase | Node.js |
| API REST | Interface com apps TASUKETE | Express/Fastify |

---

## 4. Dados a coletar

### 4.1 Prioridade P0 (críticos)

| Dado | Fonte | Protocolo | Uso |
|---|---|---|---|
| Programa em execução | FANUC | Socket Messaging | Vincular ocorrência |
| Ciclo iniciado/terminado | FANUC | Socket Messaging | Contagem de peças |
| Estado do robô | FANUC | Socket Messaging | Dashboard tempo real |

### 4.2 Prioridade P1 (importantes)

| Dado | Fonte | Protocolo | Uso |
|---|---|---|---|
| Código de alarme | FANUC | Socket Messaging | Log de erros |
| Arco iniciado/terminado | FANUC/Fronius | Socket Messaging | Validação de ciclo |
| Corrente de solda | Fronius | A definir | Análise de qualidade |

### 4.3 Prioridade P2 (desejáveis)

| Dado | Fonte | Protocolo | Uso |
|---|---|---|---|
| Tensão de solda | Fronius | A definir | Análise de qualidade |
| Velocidade de arame | Fronius | A definir | Análise de qualidade |
| Posição do robô | FANUC | Socket Messaging | Visualização 3D |

---

## 5. Interfaces Fronius — status de validação

### 5.1 Opções possíveis (não confirmadas)

| Interface | Protocolo | Uso | Status |
|---|---|---|---|
| LocalNet | Proprietário Fronius | Comunicação com RCU | ⏳ Confirmar versão |
| DeviceNet | Fieldbus | I/O industrial | ⏳ Verificar opção |
| Profibus | Fieldbus | I/O industrial | ⏳ Verificar opção |
| Ethernet | TCP/IP | Dados de processo | ⏳ Verificar opção |
| Sinais analógicos | 4-20mA / 0-10V | Corrente, tensão | ⏳ Verificar disponibilidade |

### 5.2 Pendente

- [ ] Fotografar etiqueta completa TPS 4000
- [ ] Fotografar etiqueta completa VR 7000 CMT
- [ ] Confirmar versão firmware
- [ ] Identificar interface de comunicação disponível

---

## 6. Sinais de I/O (fallback)

Se comunicação de rede não for viável, usar I/O físico:

| Sinal | Origem | Uso |
|---|---|---|
| Ciclo iniciado | FANUC (output) | Contagem de peças |
| Ciclo terminado | FANUC (output) | Contagem de peças |
| Arco iniciado | Fronius (output) | Validação de solda |
| Arco terminado | Fronius (output) | Validação de solda |
| Robô em erro | FANUC (output) | Log de erros |

---

## 7. Adaptadores a desenvolver

| Adaptador | Robô | Interface | Status |
|---|---|---|---|
| `fanuc-rj3ib-adapter` | Robô 1 (R-2000iA) | Socket Messaging | ✅ Protocolo confirmado |
| `fanuc-r30ib-adapter` | Robô 2 (M-20iA) | Socket Messaging | ⏳ Pendente confirmação |
| `fanuc-r30ib-adapter` | Robô 3 (R-1000iA) | Socket Messaging | ⏳ Pendente confirmação |
| `fronius-adapter` | TPS 4000 | A definir | ⏳ Bloqueado por validação |
| `io-fallback-adapter` | Todos | I/O físico | ⏳ Requer mapeamento |

---

## 8. Testes de comunicação pendentes

| # | Teste | Método | Responsável | Status |
|---|---|---|---|---|
| 1 | Configurar IP no Robô 1 | Menu Host Comm | Técnico | ⏳ |
| 2 | Ping no Robô 1 | `ping 192.168.1.10` | Dev | ⏳ |
| 3 | Socket Messaging responde | Script Python TCP | Dev | ⏳ |
| 4 | FTP funciona | `ftp 192.168.1.10` | Dev | ⏳ |
| 5 | Repetir testes Robô 2 e 3 | Mesmo processo | Dev | ⏳ |

---

## 9. Princípios inegociáveis

| # | Princípio |
|---|---|
| 1 | Não presumir interface sem validar fisicamente |
| 2 | Não usar FOCAS para robôs (é para CNC) |
| 3 | Separar dados FANUC (robô) de Fronius (solda) |
| 4 | Ter fallback de I/O físico se comunicação falhar |
| 5 | Gateway local com buffer offline-first |
| 6 | Documentar exatamente o que foi validado vs presumido |
| 7 | Cada robô tem seu próprio adaptador (não compartilhar) |

---

## 10. Próximos passos

### Imediato
- [ ] Configurar IP no Robô 1 (R-J3iB)
- [ ] Testar Socket Messaging no Robô 1
- [ ] Verificar protocolos no Robô 2 (R-30iB)
- [ ] Verificar protocolos no Robô 3 (R-30iB)

### Curto prazo
- [ ] Fotografar etiquetas Fronius
- [ ] Identificar interface Fronius disponível
- [ ] Instalar switch industrial
- [ ] Configurar Gateway TASUKETE

### Médio prazo
- [ ] Desenvolver adaptadores FANUC
- [ ] Implementar buffer offline
- [ ] Integrar com Supabase
- [ ] Testes E2E em produção
