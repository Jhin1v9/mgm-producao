# DECISIONS-ALIGNED.md — Alinhamento Pré-Fase 0: Confirmações Críticas

> **Status:** ✅ CONFIRMADO PELO OWNER — 2026-12-22
> **Última atualização:** 2026-12-22
> **Objetivo:** Resolver 4 pontos de alinhamento antes do Setup do Monorepo

---

## 1. Contagem de produção

### Resumo atual
Operador regista peça boa: +1 (manual)

### Decisão anterior (a preservar)
A contagem automática deve ocorrer pela **conclusão validada do ciclo FANUC**, sem duplicação.

### Proposta de alinhamento

| Modo | Como funciona | Quando usar |
|---|---|---|
| **Automático (FANUC)** | Robô completa ciclo → sistema conta automaticamente | Integração FANUC ativa |
| **Manual (fallback)** | Operário clica +1 | Sem integração ou modo contingência |
| **Anti-duplicação** | Sistema detecta se peça já foi contada pelo robô | Sempre |

**Regras confirmadas:**
- FANUC contabiliza automaticamente **apenas após evento validado de conclusão de peça**
- Sem integração disponível → registro manual controlado
- Retomadas **não podem duplicar** a produção
- **RESSALVA CRÍTICA:** Integração FANUC começa em **modo de leitura**. Não assumir que PROGRAM END = peça concluída sem validar o programa e o sinal disponível em cada robô

**Status:** ✅ Confirmado

---

## 2. Fotografia de defeito

### Resumo atual
Foto obrigatória

### Decisão anterior (a preservar)
A fotografia da ocorrência tinha sido definida como **opcional ou configurável** conforme o problema.

### Proposta de alinhamento

| Tipo de problema | Foto obrigatória? | Configuração |
|---|---|---|
| Solda escorrendo | Configurável | Default: opcional |
| Porosidade | Configurável | Default: opcional |
| Falta de soldadura | Configurável | Default: obrigatória |
| Outros | Configurável | Por política do OWNER |

**Regras confirmadas:**
- Configurável por tipo de defeito
- Motivo e localização são **obrigatórios quando aplicáveis**
- Foto obrigatória apenas nos casos definidos pela configuração de qualidade
- Não obrigar fotografia indiscriminada — prejudica ritmo de produção

**Status:** ✅ Confirmado

---

## 3. Peça ruim: reprovada vs retrabalho

### Resumo atual
Foto, texto e motivo obrigatórios

### Decisão anterior (a preservar)
Precisamos distinguir **peça reprovada** de **peça que necessita de retrabalho**.

### Proposta de alinhamento

| Classificação | Definição | Fluxo |
|---|---|---|
| **PEÇA BOA** | Aprovada, sem defeitos | +1 contagem, continua produção |
| **PEÇA RUIM — REPROVADA** | Não aprovada, não pode ser recuperada | +1 contagem (ruim), foto obrigatória, motivo, destino (sucata/retorno) |
| **PEÇA RUIM — RETRABALHO** | Não aprovada, pode ser recuperada | +1 contagem (retrabalho), foto obrigatória, motivo, vai pra fila de retrabalho |

**Diferenças:**

| Aspecto | Reprovada | Retrabalho |
|---|---|---|
| Pode ser recuperada? | ❌ Não | ✅ Sim |
| Destino | Sucata / retorno fornecedor | Fila de retrabalho |
| Notificação | Supervisor, Chefe de Fábrica | Soldador, Chefe de Fábrica, Supervisor |
| Tempo de retrabalho | N/A | Contabilizado separadamente |
| Associação à peça original | Mantida | Mantida (não gera nova unidade) |

**Regras confirmadas:**
- RETRABALHO e REPROVADA são **fluxos distintos**
- Retrabalho: exige motivo + encaminhamento ao Soldador e Chefe de Fábrica
- Reprovada: descartada, com motivo e histórico
- Classificação inicial e resultado final ficam **registrados**
- **Nenhuma classificação pode duplicar a contagem de produção**

**Status:** ✅ Confirmado

---

## 4. Três aplicações separadas

### Resumo atual
Operator, Supervisor e Soldador

### Decisão anterior (a preservar)
São aplicações **separadas**, com experiências próprias e permissões integradas.

### Confirmação da arquitetura

```
tasukete-monorepo/
├── apps/
│   ├── operator/          # PWA mobile — operário de chão de fábrica
│   ├── supervisor/        # Desktop web — OWNER, Chefe, Supervisor
│   └── soldador/          # PWA mobile — soldador manual
├── packages/
│   ├── core/              # Tipos, utils, constantes
│   ├── database/          # Supabase client, queries
│   ├── auth/              # Autenticação, papéis, permissões
│   ├── api/               # API contracts, hooks
│   ├── shared/            # Componentes compartilhados
│   ├── validation/        # Zod schemas
│   ├── i18n/              # Internacionalização (ES/PT/CA)
│   └── design-tokens/     # Tokens CSS, tema
└── supabase/
    ├── migrations/        # SQL migrations
    ├── functions/         # Edge Functions
    └── seed.sql           # Dados iniciais
```

**Regra:** Não responsivo — cada app tem experiência otimizada para seu contexto de uso.

**Regras confirmadas:**
- RETRABALHO e REPROVADA são **fluxos distintos**
- Retrabalho: exige motivo + encaminhamento ao Soldador e Chefe de Fábrica
- Reprovada: descartada, com motivo e histórico
- Classificação inicial e resultado final ficam **registrados**
- **Nenhuma classificação pode duplicar a contagem de produção**

**Status:** ✅ Confirmado

---

## 5. Princípios inegociáveis (confirmados)

| # | Princípio | Status |
|---|---|---|
| 1 | OWNER = autoridade administrativa máxima | ✅ |
| 2 | CHEFE_FABRICA = autonomia técnica e autoridade operacional | ✅ |
| 3 | PARCEIRO = relação entre trabalhadores, não cargo | ✅ |
| 4 | Operador = fluxo rápido, sem interpretar fotos técnicas | ✅ |
| 5 | Problemas = globais; localizações = específicas por peça | ✅ |
| 6 | OWNER = responsável por identificar tecnicamente pontos FANUC | ✅ |
| 7 | Luna = usa identificações do OWNER pra relacionar ocorrências | ✅ |
| 8 | Programas, versões e anotações = histórico auditável | ✅ |
| 9 | Nenhuma IA altera autonomamente programas ou parâmetros | ✅ |

---

## 6. Estado documental (reportado, não auditado)

| Métrica | Valor |
|---|---|
| Documentos | 64 |
| Funcionalidades | 316+ |
| Pastas documentais | 8 |
| Funcionalidades Program Intelligence | 66 |

**Nota:** Valores reportados pelo Kimi; ainda não constituem uma auditoria independente do repositório.

---

## 7. Próxima fase: Setup do Monorepo (Fase 0)

### Sequência correta

| Ordem | Tarefa |
|---|---|
| 1 | Validar as decisões pendentes (este documento) |
| 2 | Preparar estrutura pnpm + Turborepo |
| 3 | Configurar Vue 3, TypeScript e Vite |
| 4 | Separar as três aplicações |
| 5 | Preparar pacotes compartilhados |
| 6 | Configurar Supabase e PostgreSQL |
| 7 | Implementar autenticação, papéis e permissões |
| 8 | Preparar testes, CI/CD e padrões |
| 9 | Validar infraestrutura antes dos módulos funcionais |

### Regra fundamental

> **Não vamos permitir que a velocidade de implementação faça o Kimi simplificar ou eliminar funcionalidades que já foram definidas.**

O objetivo da Fase 0 é preparar uma fundação capaz de suportar os **316+ requisitos documentados**, não começar a construir uma versão reduzida do TASUKETE.

---

## Resumo pra responder

Copie, preencha e mande:

```
ALINHAMENTO PRÉ-FASE 0 — 2026-12-22

1. Contagem de produção: [Confirmado / Ajustar: ___]
2. Fotografia de defeito: [Confirmado / Ajustar: ___]
3. Peça ruim (reprovada vs retrabalho): [Confirmado / Ajustar: ___]
4. Três aplicações separadas: [Confirmado / Ajustar: ___]

Observações: [se houver]
```


---

## ✅ Confirmações registradas — 2026-12-22

| # | Tema | Status | Detalhe crítico |
|---|---|---|---|
| 1 | Contagem de produção | ✅ Confirmado | FANUC modo leitura, PROGRAM END requer validação |
| 2 | Fotografia de defeito | ✅ Confirmado | Configurável por tipo, motivo/localização obrigatórios |
| 3 | Peça ruim | ✅ Confirmado | Retrabalho ≠ Reprovada, sem duplicação de contagem |
| 4 | Três aplicações | ✅ Confirmado | Separadas, OWNER/Chefe usam Supervisor |

**Ressalva técnica:** A integração FANUC deve começar em modo de leitura. Não podemos assumir que PROGRAM END representa uma peça concluída sem validar o programa e o sinal disponível em cada robô.

**Próxima fase:** Setup do Monorepo (Fase 0) — preparar fundação para os 316+ requisitos documentados, sem os reduzir nem antecipar funcionalidades industriais que dependem de validação de hardware.

---

## 5. Operação manual na primeira versão (decisão 2026-12-22)

### Contexto

Os controladores FANUC (R-J3iB e R-30iB) **não possuem Ethernet nativa instalada**. As portas visíveis são RS-232C e USB. A integração automática requer placa de rede adicional ou adaptador serial.

### Decisão

**A primeira versão do TASUKETE opera 100% manual**, mas constrói toda a estrutura para futura integração automática.

| Módulo | Primeira versão | Futuro |
|---|---|---|
| Produção | Registro manual | Eventos automáticos FANUC |
| Ciclos | Operador registra | FANUC registra |
| Qualidade | Operador classifica | Dados + análise automática |
| Programas FANUC | Importação e mapeamento | Sincronização controlada |
| Pontos de solda | Identificação OWNER | Associação a eventos |
| Fronius | Registro manual | Telemetria (se disponível) |
| Luna AI | Análise de dados existentes | Análise industrial ampliada |

### O que o operador pode fazer (v1)

- [ ] Iniciar turno e selecionar uma ou várias peças
- [ ] Selecionar mesa e robô
- [ ] Registrar peças concluídas
- [ ] Classificar: Boa, Retrabalho, Reprovada, Em dúvida
- [ ] Registrar defeitos, localização e fotos
- [ ] Interromper e retomar sessão
- [ ] Registrar ocorrências e paradas

### Programa FANUC no aplicativo (v1)

Esta funcionalidade **não depende de Ethernet** — é importação de arquivo:

| Recurso | Status |
|---|---|
| Visualizador de programas FANUC | ✅ Incluído v1 |
| Lista de instruções e estrutura | ✅ Incluído v1 |
| Identificação de pontos de solda | ✅ Incluído v1 |
| Mapeamento ponto → nome físico | ✅ Incluído v1 |
| Comentários técnicos e fotos | ✅ Incluído v1 |
| Associação a localizações da peça | ✅ Incluído v1 |
| Histórico de versões | ✅ Incluído v1 |
| Comparação entre versões | ✅ Incluído v1 |

### Formatos de arquivo suportados

| Formato | Tipo | Legibilidade |
|---|---|---|
| `.LS` | Texto FANUC | ✅ Legível, parseável |
| `.TP` | Binário FANUC | ⚠️ Requer ferramenta de conversão |

### Regra inegociável

> **O TASUKETE poderá visualizar e anotar programas, mas NUNCA alterar ou enviar programas ao robô sem processo técnico separado, validado e autorizado.**

### Arquitetura preparada para o futuro

```
┌─────────────────────────────────────────┐
│         TASUKETE (v1 — Manual)          │
│                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │Operator │  │Supervisor│  │Soldador │ │
│  │  (PWA)  │  │(Desktop)│  │  (PWA)  │ │
│  └────┬────┘  └────┬────┘  └────┬────┘ │
│       │            │            │      │
│       └────────────┼────────────┘      │
│                    │                   │
│              ┌─────┴─────┐              │
│              │  Supabase │              │
│              │  (PostgreSQL)           │
│              └─────┬─────┘              │
│                    │                   │
│              ┌─────┴─────┐              │
│              │  Gateway  │ ← FUTURO    │
│              │  FANUC    │   (placa    │
│              │  Adapter  │   Ethernet) │
│              └───────────┘              │
└─────────────────────────────────────────┘
```

**Status:** ✅ Confirmado — 2026-12-22
