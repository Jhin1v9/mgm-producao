# 07-CHEFE-DE-FABRICA-APP.md — App do Chefe de Fábrica (Completo)

> **Status:** DRAFT — aguardando aprovação do owner
> **Última atualização:** 2026-12-21
> **Brainstorm owner:** 2026-12-21 (todas as sugestões aceitas)

---

## Quem é o Chefe de Fábrica

| Aspecto | Detalhe |
|---|---|
| **Quem** | Patrão/sócio técnico do owner — soldador mecatrônico programador |
| **Título** | Chefe de Fábrica |
| **Autoridade** | Braço direito do owner, administra o dia a dia |
| **Satisfação** | NÃO precisa dar satisfação de nada |
| **Permissão** | Nível fixo CHEFE_FABRICA — sem toggle, sem modo |
| **Visualização** | Vê TUDO que o owner vê |

## Palavra final na qualidade

O **chefe de fábrica** tem palavra final junto com o soldador na aprovação de qualidade:

| Situação | Quem decide |
|---|---|
| Peça em dúvida | Soldador analisa → chefe de fábrica confirma |
| Peça reparada | Soldador repara → chefe de fábrica aprova |
| Falso positivo | Chefe de Fábrica marca como "não é defeito" |
| Qualidade questionada | Chefe de Fábrica tem palavra final |

---

## Notificações que o chefe de fábrica recebe

| Evento | Notificação |
|---|---|
| Meta atingida | "✅ ALSINA: meta de 8000 atingida! Encerrar produção?" |
| Prazo próximo | "🟡 ALSINA: faltam 2 dias pro prazo" |
| Erro FANUC | "🔴 ROBÔ 2: ARC START ERROR · Mesa 03" |
| Utillaje quebrou | "🔴 Utillaje quebrou · Mesa 03 · Léo" |
| Peça em dúvida > 1h | "🟡 Peça em dúvida há 1h sem análise" |

**Quando meta é atingida:**
1. Sistema notifica chefe de fábrica
2. Ele decide: encerrar produção daquela peça ou continuar
3. Peça continua disponível (às vezes fazem peças iguais depois)

---

## Log de ações (tudo registrado)

**Tudo que acontece fica logado — ninguém faz nada sem que owner e chefe de fábrica saibam:**

| Ação | Log |
|---|---|
| Adicionar peça | "Felipe adicionou peça ALSINA · 10:23" |
| Remover peça | "Felipe removeu peça CONTENEDOR · 10:25" |
| Criar peça | "Marciel criou peça PORTON · 09:00" |
| Editar peça | "Marciel editou meta de ALSINA · 11:15" |
| Analisar defeito | "Marciel marcou peça como BOA · 10:45" |
| Reparar | "Marciel reparou peça de Felipe · 11:00" |
| Parar mesa | "Carlos parou Mesa 03 · 14:20" |
| Trocar peça | "Carlos trocou peça da Mesa 01 · 15:30" |

**Onde aparece:** feed de atividade + histórico de decisões

---

## Criação de peças — quem pode criar

| Quem | Pode criar peça? |
|---|---|
| Operador | ✅ Sim |
| Soldador | ✅ Sim |
| Chefe de Fábrica | ✅ Sim |
| Owner | ✅ Sim |

**Regra oficial (decisão owner 2026-12-24):** Qualquer operador/soldador pode criar peças — cadastro colaborativo. Não depende de autorização do OWNER ou do Chefe de Soldadura.

**Como criar:** foto + nome → criou, pronto. Disponível pra todos imediatamente.

---

## Retomada de peça interrompida

**Pergunta:** Peça interrompida pode ser retomada na mesma sessão ou exige nova seleção?

**Resposta:** Pode ser retomada na mesma sessão.

```
Operário está produzindo ALSINA na Mesa 01
    ↓
Parada: "fio enrolou" (ação criada)
    ↓
Conserta o fio
    ↓
[RETOMAR PEÇA] ← botão aparece
    ↓
Continua de onde parou (timer mantém o tempo anterior)
```

**Ou pode finalizar e começar nova:**
```
[FINALIZAR PEÇA ATUAL] [RETOMAR] [TROCAR PEÇA]
```

---

## Peça continua disponível após meta

**Pergunta:** Peça continua disponível após atingir meta?

**Resposta:** Sim, às vezes fazem peças iguais depois.

```
ALSINA: meta 8000 atingida em 15/01
    ↓
Sistema pergunta pro chefe: "Encerrar produção?"
    ↓
Se "sim" → peça vai pra "concluída" (mas continua na biblioteca)
Se "não" → peça continua disponível, meta pode ser aumentada
    ↓
Depois, se precisar fazer mais:
    ↓
Chefe pode: "Reabrir peça" ou "Criar novo pedido de ALSINA"
```

---

## Adicionar e remover peças da mesa

**Operário pode adicionar e remover peças da mesa:**

```
Mesa 01 está produzindo ALSINA
    ↓
Operário quer adicionar CONTENEDOR também
    ↓
[+ ADICIONAR PEÇA] → seleciona CONTENEDOR
    ↓
Agora Mesa 01 tem: ALSINA + CONTENEDOR
    ↓
Log: "Felipe adicionou CONTENEDOR à Mesa 01"
    ↓
Se remover:
    ↓
[- REMOVER PEÇA] → seleciona CONTENEDOR
    ↓
Log: "Felipe removeu CONTENEDOR da Mesa 01"
```

**Tudo fica logado em ações recentes.**

---

## Resumo: Papel do Chefe de Fábrica

| Função | Descrição |
|---|---|
| **Administrar** | Ver tudo, decidir tudo |
| **Qualidade** | Palavra final junto com soldador |
| **Produção** | Definir metas, prazos, prioridades |
| **Pessoas** | Reatribuir, criar pedidos |
| **Máquinas** | Parar/retomar mesas, trocar peças |
| **Log** | Tudo registrado, nada escapa |
| **Notificações** | Recebe todos os alertas importantes |
| **Autonomia** | Não precisa dar satisfação |

---

## Como funciona o login

```
LOGIN: matrícula 9001 + PIN
         ↓
Sistema verifica: role = CHEFE_FABRICA
         ↓
Admin carrega com TODAS as permissões
         ↓
Badge "CHEFE DE FÁBRICA" no header (fixo, não clicável)
         ↓
Sidebar completa, ações diretas, mensagens, alertas
```

**Sem toggle, sem "modo" — é a conta dele, sempre.**

---

## Tudo que o Chefe de Fábrica pode fazer

### 1. Visualização (tudo em tempo real)

| Função | Detalhe |
|---|---|
| Dashboard completo | Produção, OEE, metas, prazos |
| Status das mesas | Quem está em qual mesa, com qual peça, qual robô |
| Feed de atividade | Tudo que acontece na fábrica, em tempo real |
| Biblioteca de peças | Histórico completo: quem criou, quando, quantas feitas |
| Galeria de defeitos | Fotos de peças ruins, análises, reparos |
| Relatórios | Produção por período, operário, peça, mesa |

---

### 2. Ações diretas (sem burocracia)

| Ação | Exemplo |
|---|---|
| Parar mesa | "Mesa 03 parada — manutenção" |
| Retomar mesa | "Mesa 03 liberada" |
| Trocar peça da mesa | "Mesa 01: trocar ALSINA → CONTENEDOR" |
| Trocar utillaje | "Mesa 02: trocar utillaje U-123 → U-456" |
| Definir prazo | "ALSINA: prazo 15/01 (caminhão segunda)" |
| Ajustar meta | "ALSINA: meta 8000 → 8500" |
| Reatribuir operário | "Léo sai da Mesa 03, Maria entra" |
| Criar alerta | "Quando ALSINA chegar em 7000, avisar todos" |
| Resolver dúvida | Pode analisar peça em dúvida (igual soldador) |
| Marcar falso positivo | "Esse defeito não é real, ignorar" |

---

### 3. Pedidos abertos pra funcionários

**Nova funcionalidade (aceita pelo owner):**

```
┌─────────────────────────────────────────┐
│  📋 PEDIDOS ABERTOS                     │
├─────────────────────────────────────────┤
│                                         │
│  [+ NOVO PEDIDO]                        │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │ 🔴 URGENTE                        │  │
│  │ Preciso: 50 ALSINA até 12h        │  │
│  │ Para: Mesa 01 (Felipe)            │  │
│  │ Status: PENDENTE                  │  │
│  │ [Cancelar] [Marcar feito]        │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │ 🟡 NORMAL                         │  │
│  │ Preciso: utillaje U-123 limpo     │  │
│  │ Para: Soldador (Marciel)          │  │
│  │ Status: EM ANDAMENTO              │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │ 🟢 CONCLUÍDO                      │  │
│  │ Preciso: 20 CONTENEDOR ontem      │  │
│  │ Para: Mesa 02 (Léo)               │  │
│  │ Status: FEITO ✅                    │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

**Como funciona:**
1. Chefe de Fábrica cria pedido: "Preciso de X até Y hora"
2. Escolhe: urgente / normal / baixa
3. Designa: funcionário específico OU "primeiro que disponível"
4. Funcionário recebe notificação no app dele
5. Funcionário marca: "aceito" / "fazendo" / "feito"
6. Chefe de Fábrica vê status em tempo real

---

### 4. Prioridade de peças

**Nova funcionalidade (aceita pelo owner):**

```
┌─────────────────────────────────────────┐
│  ⭐ PRIORIDADES                         │
├─────────────────────────────────────────┤
│                                         │
│  Peças com prioridade (ordem de produção):│
│                                         │
│  1️⃣ 🔴 ALSINA — URGENTE                │
│     Prazo: 15/01 · Faltam: 4.753       │
│     [🔽 Rebaixar] [Remover]             │
│                                         │
│  2️⃣ 🟡 CONTENEDOR — NORMAL             │
│     Prazo: 20/01 · Faltam: 411         │
│     [🔼 Subir] [🔽 Rebaixar] [Remover]  │
│                                         │
│  3️⃣ 🟢 PORTON — BAIXA                  │
│     Prazo: 30/01 · Faltam: 1.200       │
│     [🔼 Subir] [Remover]                │
│                                         │
│  [+ Adicionar peça à prioridade]        │
│                                         │
└─────────────────────────────────────────┘
```

**O que muda pro operário:**

```
┌─────────────────────────┐
│  📚 ESCOLHER PEÇA       │
├─────────────────────────┤
│                         │
│  🔴 PRIORIDADE ALTA     │
│  ┌───────────────────┐  │
│  │ 📷 ALSINA         │  │
│  │ Meta: 3247/8000   │  │
│  │ Prazo: 15/01 ⚠️   │  │
│  │ [PRODUZIR AGORA]  │  │  ← destaque vermelho
│  └───────────────────┘  │
│                         │
│  🟡 PRIORIDADE NORMAL   │
│  ┌───────────────────┐  │
│  │ 📷 CONTENEDOR     │  │
│  │ Meta: 89/500      │  │
│  │ [Selecionar]      │  │
│  └───────────────────┘  │
│                         │
│  🟢 SEM PRIORIDADE      │
│  ┌───────────────────┐  │
│  │ 📷 PORTON         │  │
│  │ [Selecionar]      │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

**Regras:**
- Peças com prioridade aparecem no topo com badge colorido
- Operário é **incentivado** (não obrigado) a produzir prioridade alta
- Sistema sugere: "🔴 ALSINA é prioridade — quer produzir?"
- Badge na peça: "🔴 URGENTE" / "🟡 NORMAL" / "🟢 BAIXA"

---

### 5. Agendamento de produção

```
┌─────────────────────────────────────────┐
│  📅 AGENDAMENTO SEMANAL                 │
├─────────────────────────────────────────┤
│                                         │
│  SEGUNDA (16/01)                        │
│  ├─ Mesa 01: ALSINA (Felipe)           │
│  ├─ Mesa 02: CONTENEDOR (Léo)          │
│  └─ Mesa 03: ALSINA (Maria)            │
│                                         │
│  TERÇA (17/01)                          │
│  ├─ Mesa 01: PORTON (Felipe)           │
│  ├─ Mesa 02: ALSINA (Léo)              │
│  └─ Mesa 03: MANUTENÇÃO                │
│                                         │
│  [+ Adicionar dia] [Editar] [Copiar]   │
│                                         │
│  → Operário vê o que vai fazer quando loga│
│                                         │
└─────────────────────────────────────────┘
```

---

### 6. Checklist de qualidade

```
┌─────────────────────────────────────────┐
│  ✅ CHECKLIST — FIM DE TURNO            │
├─────────────────────────────────────────┤
│                                         │
│  Antes de encerrar, confira:            │
│                                         │
│  ☑ Todas as mesas limpas                │
│  ☑ Utillajes no lugar correto           │
│  ☑ Peças guardadas corretamente         │
│  ☑ Nenhuma parada pendente              │
│  ☑ Ferramentas devolvidas               │
│  ☐ Área de solda organizada             │
│                                         │
│  [FINALIZAR TURNO]                      │
│  (só ativa quando tudo marcado)         │
│                                         │
└─────────────────────────────────────────┘
```

**Checklist customizável:** chefe de fábrica define os itens no Supervisor.

---

### 7. Assinatura digital de turno

```
┌─────────────────────────────────────────┐
│  📝 ENCERRAMENTO DE TURNO               │
├─────────────────────────────────────────┤
│                                         │
│  Turno: Manhã (06:00 - 14:00)          │
│  Data: 21/12/2026                       │
│                                         │
│  RESUMO AUTOMÁTICO:                     │
│  ├─ Produção: 450 ALSINA, 89 CONTENEDOR│
│  ├─ Defeitos: 3 (1 reparado, 2 boas)   │
│  ├─ Paradas: 2 (total 45min)           │
│  └─ Incidentes: 1 utillaje quebrou     │
│                                         │
│  Observações:                           │
│  ┌───────────────────────────────────┐  │
│  |                                   |  │
│  └───────────────────────────────────┘  │
│                                         │
│  [ASSINAR E ENCERRAR]                   │
│                                         │
│  → Registro oficial, rastreável         │
│  → PDF gerado automaticamente           │
│                                         │
└─────────────────────────────────────────┘
```

---

### 8. Previsão de demanda

```
┌─────────────────────────────────────────┐
│  📈 PREVISÃO DE DEMANDA                 │
├─────────────────────────────────────────┤
│                                         │
│  ALSINA:                                │
│  ├─ Meta: 8.000                         │
│  ├─ Feitas: 3.247 (40%)                 │
│  ├─ Restam: 4.753                       │
│  ├─ Velocidade: 450/dia                 │
│  ├─ Previsão: 11 dias                   │
│  └─ Prazo: 15/01 ✅ DENTRO DO PRAZO    │
│                                         │
│  CONTENEDOR:                            │
│  ├─ Meta: 500                           │
│  ├─ Feitas: 89 (18%)                    │
│  ├─ Restam: 411                         │
│  ├─ Velocidade: 50/dia                  │
│  ├─ Previsão: 9 dias                    │
│  └─ Prazo: 12/01 ⚠️ APERTADO            │
│     (faltam 3 dias de folga)            │
│                                         │
│  PORTON:                                │
│  ├─ Meta: 1.200                         │
│  ├─ Feitas: 0 (0%)                      │
│  ├─ Velocidade: -- (não iniciado)        │
│  └─ Prazo: 30/01 🟡 SEM DADOS           │
│                                         │
└─────────────────────────────────────────┘
```

---

### 9. Comparativo entre turnos

```
┌─────────────────────────────────────────┐
│  📊 COMPARATIVO DE TURNOS              │
├─────────────────────────────────────────┤
│                                         │
│           Manhã   Tarde    Noite      │
│  ─────────────────────────────────    │
│  Produção  450      380       410       │
│  Defeitos  2%       5%        3%        │
│  Eficiência 92%     78%       85%       │
│  Paradas   45min    90min     60min     │
│                                         │
│  🏆 Melhor: MANHÃ                       │
│                                         │
│  [Ver detalhes] [Exportar PDF]          │
│                                         │
└─────────────────────────────────────────┘
```

---

### 10. Sugestões automáticas

```
┌─────────────────────────────────────────┐
│  💡 SUGESTÕES DO SISTEMA                │
├─────────────────────────────────────────┤
│                                         │
│  🔄 TROCA DE MESA                       │
│  "Sugestão: trocar Léo da Mesa 03      │
│   para Mesa 01"                         │
│  Motivo: Léo tem 20% menos defeitos    │
│   em ALSINA (peça da Mesa 01)          │
│  [Aplicar] [Ignorar]                    │
│                                         │
│  📦 PRIORIDADE                          │
│  "Sugestão: subir CONTENEDOR pra       │
│   prioridade alta"                      │
│  Motivo: prazo apertado (12/01)        │
│  [Aplicar] [Ignorar]                    │
│                                         │
│  👥 REALOCAÇÃO                          │
│  "Sugestão: Maria (Mesa 04) pode       │
│   ajudar Mesa 02 (Léo está atrasado)"  │
│  [Aplicar] [Ignorar]                    │
│                                         │
└─────────────────────────────────────────┘
```

---

### 11. Modo "visita" (apresentação)

```
┌─────────────────────────────────────────┐
│  🎬 MODO VISITA                         │
├─────────────────────────────────────────┤
│                                         │
│  Quando cliente/visitante vem:          │
│                                         │
│  [ATIVAR MODO VISITA]                   │
│                                         │
│  → Tela limpa, só dashboards bonitos    │
│  → Sem dados sensíveis:                 │
│    • Sem salários                       │
│    • Sem problemas internos             │
│    • Sem nomes de operários             │
│  → Só: produção, metas, gráficos        │
│                                         │
│  [DESATIVAR]                            │
│                                         │
└─────────────────────────────────────────┘
```

---

### 12. Integração WhatsApp/Telegram

```
Alertas importantes também vão pro WhatsApp pessoal:

🔴 Tasukete Alerta
Utillaje quebrou · Mesa 03 · Léo
[Ver no app]

🟡 Tasukete Lembrete
ALSINA: prazo em 2 dias, faltam 1.200 peças
[Ver no app]
```

**Configuração:** chefe de fábrica cadastra número no perfil.

---

### 13. Notas de voz

```
┌─────────────────────────┐
│  💬 MENSAGEM PRA FELIPE │
├─────────────────────────┤
│                         │
│  [🎤 Gravar nota]       │
│                         │
│  Ou digitar:            │
│  ┌───────────────────┐  │
│  |                   |  │
│  └───────────────────┘  │
│                         │
│  [ENVIAR]               │
│                         │
└─────────────────────────┘
```

**Funciona:** chefe de fábrica grava áudio → operário recebe e ouve no app.

---

### 14. Histórico de decisões

```
┌─────────────────────────────────────────┐
│  📜 HISTÓRICO DE DECISÕES               │
├─────────────────────────────────────────┤
│                                         │
│  21/12/2026 14:32                       │
│  Carlos definiu prazo ALSINA = 15/01   │
│                                         │
│  21/12/2026 11:15                       │
│  Carlos trocou Léo da Mesa 03 → Mesa 01 │
│                                         │
│  20/12/2026 16:45                       │
│  Carlos aumentou meta CONTENEDOR 500→550│
│                                         │
│  20/12/2026 10:20                       │
│  Carlos criou pedido: "50 ALSINA até 12h"│
│                                         │
│  [Exportar PDF] [Filtrar por data]      │
│                                         │
└─────────────────────────────────────────┘
```

---

## Resumo visual: Sidebar do Chefe de Fábrica

```
┌──────────┬──────────────────────────────┐
│          │                              │
│ 📊 Dashboard                              │
│ 🔧 Produção                               │
│ 📐 Mesas                                  │
│ 📦 Peças                                  │
│ 🛠️ Utillajes                              │
│ 👥 Pessoas                                │
│ 📈 Relatórios                             │
│ ⭐ Prioridades          ← NOVO            │
│ 📋 Pedidos              ← NOVO            │
│ 📅 Agendamento          ← NOVO            │
│ ✅ Checklist            ← NOVO            │
│ 📝 Encerramento         ← NOVO            │
│ 💬 Mensagens            ← NOVO            │
│ ⚡ Ações Rápidas        ← NOVO            │
│ 🔔 Alertas            ← NOVO            │
│ 💡 Sugestões          ← NOVO            │
│ 🎬 Modo Visita        ← NOVO            │
│ 📜 Histórico          ← NOVO            │
│                              │
│          │                              │
└──────────┴──────────────────────────────┘
```

---

## Schema adicional (novas tabelas)

```sql
-- Pedidos abertos
CREATE TABLE requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  created_by UUID REFERENCES profiles(id),  -- chefe de fábrica
  assigned_to UUID REFERENCES profiles(id),  -- funcionário (NULL = qualquer)
  description TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('urgente', 'normal', 'baixa')),
  status TEXT CHECK (status IN ('pendente', 'aceito', 'fazendo', 'feito', 'cancelado')),
  due_time TIMESTAMPTZ,  -- até quando precisa
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Prioridades de peças
CREATE TABLE piece_priorities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  piece_id UUID NOT NULL,
  priority INT NOT NULL,
  set_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(factory_id, piece_id),
  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);

-- Agendamento de produção
CREATE TABLE production_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id),
  date DATE NOT NULL,
  table_id UUID REFERENCES cells(id),
  piece_id UUID NOT NULL,
  operator_id UUID NOT NULL REFERENCES profiles(id),
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (factory_id, piece_id)
    REFERENCES fabricable_pieces(factory_id, id)
);

-- Checklists
CREATE TABLE checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  name TEXT NOT NULL,  -- 'Fim de turno', 'Início de turno'
  items JSONB NOT NULL,  -- ["Mesas limpas", "Utillajes no lugar", ...]
  created_by UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT true
);

-- Assinaturas de turno
CREATE TABLE shift_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  shift_id UUID REFERENCES shifts(id),
  signed_by UUID REFERENCES profiles(id),  -- chefe de fábrica
  summary JSONB NOT NULL,  -- produção, defeitos, paradas
  notes TEXT,
  signature_data TEXT,  -- hash ou dados da assinatura
  signed_at TIMESTAMPTZ DEFAULT now()
);

-- Sugestões do sistema
CREATE TABLE suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  type TEXT NOT NULL,  -- 'troca_mesa', 'prioridade', 'realocacao'
  payload JSONB NOT NULL,  -- dados da sugestão
  status TEXT CHECK (status IN ('pendente', 'aplicada', 'ignorada')),
  applied_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Histórico de decisões
CREATE TABLE decision_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID REFERENCES factories(id),
  operator_id UUID REFERENCES profiles(id),  -- quem decidiu
  action TEXT NOT NULL,  -- 'definir_prazo', 'trocar_mesa', 'ajustar_meta'...
  payload JSONB NOT NULL,  -- o que mudou
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

*Próximo passo: owner aprova → atualizar docs dependentes (PRD, FEATURES, API, SCHEMA)*
