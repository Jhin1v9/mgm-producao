# HARDWARE-INVENTORY.md — Inventário Técnico de Hardware

> **Status:** EM VALIDAÇÃO — dados físicos identificados, interfaces pendentes
> **Última atualização:** 2026-12-22
> **Fonte:** Fotos do chão de fábrica + especificação técnica do owner

---

## ⚠️ Correções críticas ao inventário anterior

| Erro anterior | Correção |
|---|---|
| "FOCAS como protocolo do R-30iB" | ❌ FOCAS é para CNC FANUC, não robôs. Verificar opções reais do R-30iB |
| "RCU 5000i é Teach Pendant do robô" | ❌ RCU 5000i é controle remoto da fonte Fronius via LocalNet |
| "Cilindros são CO₂/Argônio" | ❌ Pressão não identifica gás. Ler etiquetas dos cilindros |
| "Cabos Ethernet = interface configurada" | ❌ Presença de cabos não prova interface disponível |
| "3 robôs R-2000iA com R-J3iB" | ⚠️ Divergência: agora aparece ARC Mate 120iC com R-30iB. Podem ser células diferentes |

---

## 1. Inventário físico identificado

### 1.1 Robôs FANUC

| Item | Identificação | Status |
|---|---|---|
| **Robô 1 (foto)** | ARC Mate 120iC | ✅ Confirmado na placa do braço |
| **Controlador do Robô 1** | R-30iB, S/N E15831323, 2015-08 | ✅ Confirmado na etiqueta |
| **Robôs 2 e 3** | R-2000iA (documentação anterior) | ⏳ Pendente confirmação física |
| **Controladores dos Robôs 2/3** | R-J3iB (documentação anterior) | ⏳ Pendente confirmação física |

**Divergência a resolver:** Quantos ARC Mate 120iC vs R-2000iA? Qual controlador em cada robô?

### 1.2 Fontes de Solda Fronius

| Item | Identificação | Status |
|---|---|---|
| **Fonte principal** | TPS 4000 (vermelha) | ✅ Confirmada visualmente |
| **Unidade de alimentação** | VR 7000 CMT | ✅ Confirmada visualmente |
| **Variante exata da fonte** | [Pendente] | ⏳ Confirmar modelo completo |
| **Firmware da fonte** | [Pendente] | ⏳ Verificar versão |
| **Compatibilidade CMT** | Depende de fonte + unidade + configuração | ⏳ Validar combinação |

### 1.3 Interface de Comando

| Item | Identificação | Status |
|---|---|---|
| **RCU 5000i** | Controle remoto Fronius via LocalNet | ✅ Confirmado |
| **Função real** | Interface de programação/monitoramento da fonte | ✅ Corrigido |
| **NÃO é** | Teach Pendant do robô FANUC | ❌ Erro anterior corrigido |

### 1.4 Periféricos

| Item | Identificação | Status |
|---|---|---|
| **Cilindros de gás** | 300 bar, conteúdo desconhecido | ⏳ Ler etiquetas (CO₂? Ar? Mistura?) |
| **Tocha de solda** | MIG/MAG com cabo corrugado | ✅ Confirmada visualmente |
| **Cabos Ethernet** | Presentes no controlador | ⏳ Verificar se interface está configurada |

---

## 2. Validações pendentes por equipamento

### 2.1 FANUC R-30iB (Robô 1)

| Validação | Método | Prioridade |
|---|---|---|
| Opções de software instaladas | Menu de status do controlador | 🔴 Alta |
| Configuração TCP/IP | Tela de rede do teach pendant | 🔴 Alta |
| FTP disponível? | Tentativa de conexão | 🟡 Média |
| Socket Messaging habilitado? | Verificar opção R648 ou similar | 🟡 Média |
| EtherNet/IP instalado? | Verificar opção R834 ou similar | 🟡 Média |
| PC Interface / SNPX? | Verificar opções de comunicação | 🟡 Média |
| Sinais de ciclo disponíveis | Mapear I/O do sistema | 🔴 Alta |

**Documentação FANUC:** Socket Messaging usa TCP/IP para intercâmbio de dados. EtherNet/IP requer opção específica. Não presumir disponibilidade.

### 2.2 FANUC R-J3iB (Robôs 2/3, se confirmado)

| Validação | Método | Prioridade |
|---|---|---|
| Confirmar modelo do controlador | Etiqueta física | 🔴 Alta |
| Opções de comunicação | Menu do controlador | 🔴 Alta |
| Compatibilidade com R-30iB | Comparar interfaces | 🟡 Média |

### 2.3 Fronius TPS 4000 + VR 7000 CMT

| Validação | Método | Prioridade |
|---|---|---|
| Variante exata da fonte | Placa de identificação | 🔴 Alta |
| Versão de firmware | Display da fonte ou RCU | 🔴 Alta |
| Funções CMT disponíveis | Manual Fronius + teste | 🟡 Média |
| Interface de comunicação | Verificar opções (DeviceNet? Profibus? Ethernet?) | 🔴 Alta |
| Sinais disponíveis para leitura | Documentação Fronius | 🟡 Média |

### 2.4 Gases

| Validação | Método | Prioridade |
|---|---|---|
| Tipo de gás nos cilindros | Ler etiquetas | 🔴 Alta |
| Fluxo de gás configurado | Verificar no sistema | 🟡 Média |

---

## 3. Divergência crítica: quantos robôs, quais modelos?

### Documentação anterior
- 3 robôs FANUC R-2000iA
- Controladores R-J3iB
- Células MGM

### Foto atual
- 1 robô FANUC ARC Mate 120iC
- Controlador R-30iB
- Serial E15831323, 2015-08

### Hipóteses

| Hipótese | Probabilidade | Ação |
|---|---|---|
| Células diferentes na mesma fábrica | Alta | Inventariar separadamente |
| Documentação anterior estava errada | Média | Corrigir documentação |
| Robôs novos substituíram antigos | Baixa | Verificar com owner |

**Ação necessária:** Owner confirma quantos robôs de cada modelo existem na fábrica.

---

## 4. Checklist de validação antes da integração

| # | Item | Responsável | Status |
|---|---|---|---|
| 1 | Confirmar quantidade e modelo de cada robô | Owner | ⏳ |
| 2 | Fotografar etiquetas de todos os controladores | Owner | ⏳ |
| 3 | Fotografar etiquetas das fontes Fronius | Owner | ⏳ |
| 4 | Ler etiquetas dos cilindros de gás | Owner | ⏳ |
| 5 | Verificar opções de comunicação no R-30iB | Técnico/Owner | ⏳ |
| 6 | Verificar opções de comunicação no R-J3iB | Técnico/Owner | ⏳ |
| 7 | Confirmar variantes e firmwares Fronius | Técnico/Owner | ⏳ |
| 8 | Mapear I/O disponível para sinais de ciclo | Técnico | ⏳ |
| 9 | Testar conectividade TCP/IP com robôs | Dev | ⏳ |
| 10 | Documentar interfaces confirmadas | Dev | ⏳ |

---

## 5. O que NÃO fazer

| ❌ Não fazer | Por quê |
|---|---|
| Presumir FOCAS funciona no R-30iB | FOCAS é para CNC, não robôs |
| Presumir Socket Messaging está habilitado | Requer opção específica |
| Presumir EtherNet/IP está instalado | Requer opção específica |
| Tratar RCU 5000i como API de comunicação | É interface humana, não máquina |
| Presumir funções CMT disponíveis | Depende de combinação fonte+unidade |
| Misturar inventários de células diferentes | Pode gerar drivers incorretos |

---

## 6. Próximo passo

Criar `INDUSTRIAL-INTEGRATION-SPEC.md` com:
- Interfaces confirmadas (após validação)
- Interfaces possíveis (a testar)
- Testes de comunicação pendentes
- Adaptadores a desenvolver
