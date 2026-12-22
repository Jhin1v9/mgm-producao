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

### 1.1 Robôs FANUC (configuração confirmada pelo owner)

| Robô | Modelo | Controlador | Status |
|---|---|---|---|
| **Robô 1** | M-20iA/20M | [Pendente confirmação] | ✅ Modelo confirmado |
| **Robô 2** | R-2000iA/165F | **R-J3iB** | ✅✅ Modelo + controlador confirmados |
| **Robô 3** | [A identificar] | [A identificar] | ⏳ Owner vai verificar |

**Nota:** São 2 robôs, não 3. Modelos distintos, controladores provavelmente distintos.

### 1.1.1 Robô 1 — M-20iA/20M

| Atributo | Valor |
|---|---|
| **Modelo** | M-20iA/20M |
| **Tipo** | Robô de manipulação/solda |
| **Carga útil** | 20 kg |
| **Alcance** | ~1.8m |
| **Controlador** | [Pendente — provável R-30iA ou R-30iB] |
| **Aplicação** | Solda ou manipulação |

### 1.1.2 Robô 2 — R-2000iA/165F (CONFIRMADO)

| Atributo | Valor |
|---|---|
| **Modelo** | R-2000iA/165F |
| **Tipo** | Robô de grande porte |
| **Carga útil** | 165 kg |
| **Alcance** | ~2.65m |
| **Controlador** | **R-J3iB** ✅ Confirmado pelo owner |
| **Aplicação** | [A confirmar com owner] |

**Nota:** R-J3iB é controlador mais antigo. Interfaces de comunicação podem ser mais limitadas que R-30iB.

### 1.1.3 Robô 3 — [A IDENTIFICAR]

| Atributo | Valor |
|---|---|
| **Modelo** | [Owner vai verificar] |
| **Controlador** | [A identificar] |
| **Carga útil** | [A identificar] |
| **Aplicação** | [A identificar] |

**Ação:** Owner verifica qual é o terceiro robô e fotografa a placa de identificação.

### 1.1.3 Foto anterior — divergência resolvida

| Item | Situação |
|---|---|
| ARC Mate 120iC na foto | Era o R-2000iA/165F (placa mal lida) |
| R-30iB na foto | Pode ser o controlador do M-20iA/20M |
| Documentação anterior "3 robôs" | ❌ Erro — são 2 robôs |

**Ação pendente:** Fotografar etiquetas dos controladores de cada robô pra confirmar modelo exato.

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

## 3. Configuração em atualização: 3 robôs identificados

### Configuração confirmada pelo owner (2026-12-22)

| Robô | Modelo | Controlador | Função |
|---|---|---|---|
| **Robô 1** | M-20iA/20M | [Pendente] | [A confirmar] |
| **Robô 2** | R-2000iA/165F | **R-J3iB** ✅ | [A confirmar] |
| **Robô 3** | [A identificar] | [A identificar] | [A confirmar] |

**Nota:** Documentação anterior mencionava 3 robôs. Agora confirmado: são 3 robôs, mas o terceiro ainda não foi identificado.

### Correções aplicadas

| Documentação anterior | Correção |
|---|---|
| "3 robôs R-2000iA" | ❌ São 2 robôs, modelos diferentes |
| "Controladores R-J3iB" | ⚠️ Provavelmente 1 R-J3iB + 1 R-30iB |
| "ARC Mate 120iC" | ❌ Era R-2000iA/165F (placa mal lida) |

### Pendente

| Item | Ação |
|---|---|
| Confirmar controlador do M-20iA/20M | Fotografar etiqueta |
| ~~Confirmar controlador do R-2000iA/165F~~ | ✅ **R-J3iB confirmado** |
| Função de cada robô | Perguntar ao owner |

---

## 4. Checklist de validação antes da integração

| # | Item | Responsável | Status |
|---|---|---|---|
| 1 | ✅ Confirmar quantidade de robôs | Owner | ✅ **3 robôs** (terceiro a identificar) |
| 1a | Identificar modelo do Robô 3 | Owner | ⏳ |
| 2 | Fotografar etiquetas de todos os controladores | Owner | ⏳ |
| 3 | Fotografar etiquetas das fontes Fronius | Owner | ⏳ |
| 4 | Ler etiquetas dos cilindros de gás | Owner | ⏳ |
| 5 | Verificar opções de comunicação no controlador do M-20iA | Técnico/Owner | ⏳ |
| 6 | Verificar opções de comunicação no controlador do R-2000iA | Técnico/Owner | ⏳ |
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
