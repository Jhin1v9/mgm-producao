# HARDWARE-INVENTORY.md — Inventário Técnico de Hardware

> **Status:** EM VALIDAÇÃO — dados físicos identificados, interfaces pendentes
> **Última atualização:** 2026-12-22
> **Fonte:** Fotos do chão de fábrica + especificação técnica do owner

---

## 📷 Registro fotográfico

| # | Arquivo | Conteúdo | Data |
|---|---|---|---|
| 1 | KIMI_BB89AE06 | Robô 3 — braço FANUC R-1000iA/80F com tocha MIG/MAG | 2026-12-22 |
| 2 | KIMI_75356BC9 | Controlador Robô 3 — FANUC SYSTEM R-30iB, etiqueta R-1000iA | 2026-12-22 |
| 3 | KIMI_8C350E64 | Controlador Robô 2 — etiqueta ARC Mate 120iC, R-30iB visível | 2026-12-22 |
| 4 | KIMI_DC64B3E1 | Braço Robô 2 — etiqueta "FANUC Robot M-20iA 20M" | 2026-12-22 |
| 5 | KIMI_A6EF79BA | Teach Pendant R-J3iB — Robô 1 rodando programa IND_K_M2, LEDs WELD ENBL + ARC ESTAB | 2026-12-22 |
| 6 | KIMI_F994F19A | R-J3iB — Menu SYSTEM, Clock Display | 2026-12-22 |
| 7 | KIMI_52FC35FD | R-J3iB — Version ID página 1/11 (software, servo, boot) | 2026-12-22 |
| 8 | KIMI_7B57D661 | R-J3iB — Version ID FANUC ARC Tool 7D80/A1 | 2026-12-22 |
| 9 | D08E7916 | R-30iB — Version ID Robô 2 página 19/19 (boot, firmware) | 2026-12-22 |
| 10 | E880309A | R-30iB — Version ID Robô 2 página 1/19 (ArcTool, M-20iA/20M) | 2026-12-22 |

**Nota:** Fotos originais armazenadas pelo owner. Este documento registra o conteúdo analisado.

---

## ⚠️ Correções críticas ao inventário anterior

| Erro anterior | Correção |
|---|---|
| "FOCAS como protocolo do R-30iB" | ❌ FOCAS é para CNC FANUC, não robôs. Verificar opções reais do R-30iB |
| "RCU 5000i é Teach Pendant do robô" | ❌ RCU 5000i é controle remoto da fonte Fronius via LocalNet |
| "Cilindros são CO₂/Argônio" | ❌ Pressão não identifica gás. Ler etiquetas dos cilindros |
| "Cabos Ethernet = interface configurada" | ❌ Presença de cabos não prova interface disponível |
| "3 robôs R-2000iA com R-J3iB" | ❌ Configuração real: modelos distintos, controladores distintos |

---

## 1. Inventário físico identificado

### 1.0 Resumo de status (atualizado 2026-12-24)

| Categoria | Itens |
|---|---|
| ✅ **Confirmado** (evidência fotográfica + owner) | Robô 1 (R-2000iA/165F + R-J3iB), Robô 2 (M-20iA/20M + R-30iB), fonte Fronius TPS 4000 + VR 7000 CMT (visual), tocha MIG/MAG, RCU 5000i |
| ⏳ **Em instalação** | Robô 3 (R-1000iA/80F + R-30iB) — identificado, aguardando instalação completa |
| ⏳ **Pendente de validação** | Software do Robô 3, variante/firmware Fronius, tipo de gás dos cilindros, interfaces de rede (TCP/IP, FTP, Socket Messaging, EtherNet/IP, PC Interface/SNPX), I/O de sinais de ciclo |
| ❌ **Sem evidência** | 4º robô (se existir) — quantidade **pendente de confirmação do owner**, não assumida |

### 1.1 Robôs FANUC — configuração confirmada pelo owner (2026-12-22)

| Robô | Posição | Modelo | Controlador | Aplicação | Software | Status |
|---|---|---|---|---|---|---|
| **Robô 1** | **Mesa 1/2 (fixas)** | R-2000iA/165F | **R-J3iB** | **Solda** ✅ | **ArcTool** | ✅✅✅ Completo |
| **Robô 2** | **Mesa 3/4 (giratórias)** | **M-20iA/20M** | **R-30iB** | **Solda** ✅ | **ArcTool** | ✅✅✅ Completo |
| **Robô 3** | **Em instalação** | **R-1000iA/80F** | **R-30iB** | **Solda** ✅ | [Pendente] | ✅ Identificado · ⏳ Em instalação |

**Total: 3 robôs identificados com evidência.** Robô 1 e Robô 2 com identificação
completa (operacionais); Robô 3 identificado, **em instalação**. **Não há evidência de
um 4º robô** — se existir, a quantidade fica explicitamente **pendente de confirmação
pelo owner**. Nenhum 4º robô foi assumido nesta revisão.

### 1.1.1 Robô 1 — R-2000iA/165F (✅✅✅ COMPLETO 2026-12-22)

| Atributo | Valor |
|---|---|
| **Posição** | **Mesa 1/2 (fixas)** |
| **Modelo** | R-2000iA/165F |
| **Tipo** | Robô de grande porte |
| **Carga útil** | 165 kg |
| **Alcance** | ~2.65m |
| **Controlador** | **R-J3iB** ✅ Confirmado pelo owner |
| **Aplicação** | **Solda** ✅ Confirmado por ArcTool + LEDs WELD/ARC |
| **Software** | **FANUC ArcTool** ✅ Confirmado no Version ID |

**Version ID (2026-12-22):**
| Item | Valor |
|---|---|
| Software | FANUC ARC Tool |
| Software Edition | 7D80/A1 |
| S/W Serial No. | 007003 |
| Controller ID | F00000 |
| Robô | R-2000i/165F/STND-SF |
| Servo Code | V17.00S |
| Cart. Mot. Parameter | V3.02 |
| Joint Mot. Parameter | V3.03 |
| Software Edition No. | V6.10P/A1 |
| Boot MONITOR | V6.4000 |
| Teach Pendant | 7D01/05I |

**Evidência de solda ativa:**
- LEDs WELD ENBL + ARC ESTAB acesos no Teach Pendant
- Programa `IND_K_M2` rodando em modo automático
- Software ArcTool instalado

**Nota:** R-J3iB é controlador mais antigo. Interfaces de comunicação podem ser mais limitadas que R-30iB.

### 1.1.2 Robô 2 — M-20iA/20M (✅✅✅ COMPLETO 2026-12-22)

| Atributo | Valor |
|---|---|
| **Posição** | **Mesa 3/4 (giratórias)** |
| **Modelo** | **M-20iA/20M** ✅ Confirmado por foto do braço |
| **Tipo** | Robô de solda |
| **Carga útil** | 20 kg |
| **Alcance** | ~1.8m |
| **Controlador** | **R-30iB** ✅ Confirmado por foto |
| **Aplicação** | **Solda** ✅ Confirmado por ArcTool |
| **Software** | **ArcTool V8.23P/A3** ✅ Confirmado no Version ID |

**Version ID (2026-12-22):**
| Item | Valor |
|---|---|
| Software | ArcTool |
| S/W Serial No. | 88150 |
| Controller ID | 2834364 |
| Robô | M-20iA/20M |
| Software Edition | V8.23P/A3 |
| Servo Code | V10.01 |
| Cart. Mot. Parameter | V3.00 |
| Joint Mot. Parameter | V3.01 |
| DCS | V3.7.0 |
| Stop pattern | A |
| Update Version | None |
| Customization Ver. | None |
| Root Version | V8.2318 |
| Boot MONITOR | V8.30P/31 |
| Teach Pendant | 7D0A/01N |
| Browser Plugins | V8.2318 |
| TP Core Firmware | V8.23P/A3 |
| Media from FRL | 04/26/2017 |

**✅ Identificação completa:**
- **Braço:** Foto mostra etiqueta "FANUC Robot M-20iA 20M" no braço
- **Controlador:** Foto mostra "FANUC SYSTEM R-30iB"
- **Software:** ArcTool confirmado no Version ID

**⚠️ Nota sobre a etiqueta do controlador:** A etiqueta do controlador menciona "ARC Mate 120iC" (nº série E-80605), mas o braço conectado é M-20iA/20M. Isso indica:
- Controlador reutilizado de instalação anterior (ARC Mate 120iC)
- Ou etiqueta interna não atualizada durante manutenção

**Conclusão:** O robô real é **M-20iA/20M** com controlador **R-30iB** e software **ArcTool**. A etiqueta "ARC Mate 120iC" é do controlador, não do braço.

**Especificações do controlador (da etiqueta):**
- Peso: 120 kg
- Input: 380-415/440-500 VAC (multi-tap)
- EN55011 Group 1 Class A
- Short circuit rating: 230V/5000A, 380V/2500A, 500V/1500A

### 1.1.3 Robô 3 — R-1000iA/80F (✅ IDENTIFICADO 2026-12-22)

| Atributo | Valor |
|---|---|
| **Posição** | **Em instalação** (mesas sendo montadas) |
| **Modelo** | **R-1000iA/80F** |
| **Tipo** | Robô de solda |
| **Carga útil** | 80 kg |
| **Alcance** | ~2.23m |
| **Controlador** | **R-30iB** ✅ Confirmado por foto |
| **Aplicação** | **Solda MIG/MAG** ✅ Tocha visível na foto |
| **Fonte** | Fronius TPS 4000 + VR 7000 CMT |
| **Status operacional** | Pronto pra funcionar, aguardando instalação completa |

**Evidência:** Foto do braço com etiqueta "FANUC Robot R-1000iA/80F" + foto do controlador com etiquetas "FANUC SYSTEM R-30iB" e "R-1000iA".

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

### 2.1 FANUC R-30iB (Robô 2 — M-20iA/20M, CONFIRMADO)

| Validação | Método | Prioridade |
|---|---|---|
| ~~Confirmar modelo do controlador~~ | Etiqueta física | ✅ **R-30iB confirmado** |
| Confirmar modelo real do robô | Comparar nº série braço vs controlador | 🔴 Alta |
| Opções de software instaladas | Menu de status do controlador | 🔴 Alta |
| Configuração TCP/IP | Tela de rede do teach pendant | 🔴 Alta |
| FTP disponível? | Tentativa de conexão | 🟡 Média |
| Socket Messaging habilitado? | Verificar opção R648 ou similar | 🟡 Média |
| EtherNet/IP instalado? | Verificar opção R834 ou similar | 🟡 Média |
| PC Interface / SNPX? | Verificar opções de comunicação | 🟡 Média |
| Sinais de ciclo disponíveis | Mapear I/O do sistema | 🔴 Alta |

**Documentação FANUC:** Socket Messaging usa TCP/IP para intercâmbio de dados. EtherNet/IP requer opção específica. Não presumir disponibilidade.

### 2.2 FANUC R-30iB (Robô 3 — R-1000iA/80F, CONFIRMADO)

| Validação | Método | Prioridade |
|---|---|---|
| ~~Confirmar modelo do controlador~~ | Etiqueta física | ✅ **R-30iB confirmado** |
| ~~Confirmar modelo do robô~~ | Etiqueta física | ✅ **R-1000iA/80F confirmado** |
| Opções de software instaladas | Menu de status do controlador | 🔴 Alta |
| Configuração TCP/IP | Tela de rede do teach pendant | 🔴 Alta |
| FTP disponível? | Tentativa de conexão | 🟡 Média |
| Socket Messaging habilitado? | Verificar opção R648 ou similar | 🟡 Média |
| EtherNet/IP instalado? | Verificar opção R834 ou similar | 🟡 Média |
| PC Interface / SNPX? | Verificar opções de comunicação | 🟡 Média |
| Sinais de ciclo disponíveis | Mapear I/O do sistema | 🔴 Alta |

### 2.3 FANUC R-J3iB (Robô 1 — R-2000iA/165F)

| Validação | Método | Prioridade |
|---|---|---|
| ~~Confirmar modelo do controlador~~ | Etiqueta física | ✅ **R-J3iB confirmado** |
| Opções de comunicação | Menu do controlador | 🔴 Alta |
| Compatibilidade com R-30iB | Comparar interfaces | 🟡 Média |

### 2.4 Fronius TPS 4000 + VR 7000 CMT

| Validação | Método | Prioridade |
|---|---|---|
| Variante exata da fonte | Placa de identificação | 🔴 Alta |
| Versão de firmware | Display da fonte ou RCU | 🔴 Alta |
| Funções CMT disponíveis | Manual Fronius + teste | 🟡 Média |
| Interface de comunicação | Verificar opções (DeviceNet? Profibus? Ethernet?) | 🔴 Alta |
| Sinais disponíveis para leitura | Documentação Fronius | 🟡 Média |

### 2.5 Gases

| Validação | Método | Prioridade |
|---|---|---|
| Tipo de gás nos cilindros | Ler etiquetas | 🔴 Alta |
| Fluxo de gás configurado | Verificar no sistema | 🟡 Média |

---

## 3. Checklist de validação antes da integração

| # | Item | Responsável | Status |
|---|---|---|---|
| 1 | ✅ Confirmar quantidade de robôs | Owner | ✅ **3 robôs identificados; 4º (se existir) sem evidência — pendente de confirmação** |
| 1a | ✅ Identificar modelo do Robô 3 | Owner | ✅ **R-1000iA/80F + R-30iB** |
| 1b | ✅ Identificar controlador do Robô 2 | Owner | ✅ **R-30iB confirmado** |
| 1c | ✅ Confirmar modelo real do Robô 2 | Owner | ✅ **M-20iA/20M confirmado** |
| 1d | ✅ Confirmar aplicação do Robô 2 | Owner | ✅ **Solda confirmada (ArcTool)** |
| 1e | ✅ Version ID Robô 2 (M-20iA/20M) | Owner | ✅ **ArcTool V8.23P/A3** |
| 2 | Fotografar etiquetas de todos os controladores | Owner | ✅ (2 de 3 completos, Robô 1 pendente) |
| 3 | Fotografar etiquetas das fontes Fronius | Owner | ⏳ |
| 4 | Ler etiquetas dos cilindros de gás | Owner | ⏳ |
| 5 | Verificar opções de comunicação no R-30iB (Robô 2) | Técnico/Owner | ⏳ |
| 6 | Verificar opções de comunicação no R-30iB (Robô 3) | Técnico/Owner | ⏳ |
| 7 | Verificar opções de comunicação no R-J3iB (Robô 1) | Técnico/Owner | ⏳ |
| 8 | Confirmar variantes e firmwares Fronius | Técnico/Owner | ⏳ |
| 9 | Mapear I/O disponível para sinais de ciclo | Técnico | ⏳ |
| 10 | Testar conectividade TCP/IP com robôs | Dev | ⏳ |
| 11 | Documentar interfaces confirmadas | Dev | ⏳ |

---

## 4. O que NÃO fazer

| ❌ Não fazer | Por quê |
|---|---|
| Presumir FOCAS funciona no R-30iB | FOCAS é para CNC, não robôs |
| Presumir Socket Messaging está habilitado | Requer opção específica |
| Presumir EtherNet/IP está instalado | Requer opção específica |
| Tratar RCU 5000i como API de comunicação | É interface humana, não máquina |
| Presumir funções CMT disponíveis | Depende de combinação fonte+unidade |
| Misturar inventários de células diferentes | Pode gerar drivers incorretos |

---

## 5. Próximo passo

Criar `INDUSTRIAL-INTEGRATION-SPEC.md` com:
- Interfaces confirmadas (após validação)
- Interfaces possíveis (a testar)
- Testes de comunicação pendentes
- Adaptadores a desenvolver
