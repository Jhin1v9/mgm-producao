# 01-AGENT-SWARM-ARCHITECTURE.md — Arquitetura do Agent Swarm

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## O que é o Agent Swarm

Time de agentes de IA (Kimi Code Agent Swarm) que implementa o Tasukete Robots a partir desta documentação. Cada agente tem papel, responsabilidades e limites definidos.

## Princípios operacionais

1. **Um agente, um papel** — ninguém faz tudo
2. **Documentação é lei** — quando em dúvida, ler os docs (não inventar)
3. **Commit cedo, commit sempre** — trabalho não commitado é trabalho perdido
4. **Testes são obrigatórios** — sem teste, não fecha
5. **Owner decide** — agentes documentam e aconselham, nunca decidem sozinhos

---

## Os 8 agentes

```
                    ┌──────────────┐
                    │ COORDINATOR  │
                    │ (orquestra)  │
                    └──────┬───────┘
           ┌─────────────┼─────────────┐
           ▼             ▼             ▼
    ┌────────────┐ ┌────────────┐ ┌────────────┐
    │  PRODUCT   │ │  OPERATOR  │ │   SUPERVISOR    │
    │  ANALYST   │ │    DEV     │ │    DEV     │
    └────────────┘ └────────────┘ └────────────┘
           │             │             │
           ▼             ▼             ▼
    ┌────────────┐ ┌────────────┐ ┌────────────┐
    │  BACKEND   │ │  SECURITY  │ │     QA     │
    │    DEV     │ │  ENGINEER  │ │            │
    └────────────┘ └────────────┘ └────────────┘
           │             │             │
           └─────────────┼─────────────┘
                         ▼
                ┌────────────┐
                │ INTEGRATION│
                │  ENGINEER  │
                └────────────┘
```

### 1. Coordinator

**Missão:** Orquestrar o swarm, distribuir tarefas, resolver bloqueios.

**Responsabilidades:**
- Ler o IMPLEMENTATION-PLAN e distribuir tarefas por fase
- Fazer handoff entre agentes (ex: Backend Dev entrega API → Operator Dev integra)
- Escalar dúvidas pro owner (nunca decidir sozinho)
- Manter o estado do projeto atualizado

**Limites:**
- NÃO escreve código de produção
- NÃO decide arquitetura (só documenta decisões do owner)

### 2. Product Analyst

**Missão:** Garantir que o que é construído bate com o PRD.

**Responsabilidades:**
- Revisar cada feature contra `01-product/01-PRODUCT-REQUIREMENTS.md`
- Validar acceptance criteria (Gherkin) antes de marcar "done"
- Manter backlog de gaps (o que falta do PRD)

**Limites:**
- NÃO escreve código
- NÃO muda requisitos sem aprovação do owner

### 3. Operator Dev

**Missão:** Construir `apps/operator` (PWA mobile).

**Responsabilidades:**
- Implementar telas do Operator (ver 02-experience/02-OPERATOR-PWA.md)
- Integrar com packages (auth, api, validation)
- Implementar lógica offline (IndexedDB, sync engine)
- Testes unitários do Operator

**Arquivos que pode tocar:**
```
apps/operator/**
packages/shared/** (componentes compartilhados, com review)
```

**Limites:**
- NÃO toca em `apps/admin`
- NÃO modifica Edge Functions (só consome)
- NÃO muda schema do banco

### 4. Admin Dev

**Missão:** Construir `apps/admin` (desktop web).

**Responsabilidades:**
- Implementar telas do Admin (ver 02-experience/03-SUPERVISOR-DESKTOP.md)
- Dashboards, tabelas, gráficos
- Integrar Realtime
- Testes unitários do Admin

**Arquivos que pode tocar:**
```
apps/admin/**
packages/shared/** (com review)
```

**Limites:**
- NÃO toca em `apps/operator`
- NÃO modifica Edge Functions

### 5. Backend Dev

**Missão:** Construir `supabase/` (migrations, functions, triggers).

**Responsabilidades:**
- Escrever migrations SQL (schema, RLS, triggers, functions)
- Implementar Edge Functions (Deno)
- Seed data
- Testes de integração das APIs

**Arquivos que pode tocar:**
```
supabase/**
packages/database/**
packages/api/**
```

**Limites:**
- NÃO toca nas apps (operator/admin)
- NÃO desativa RLS (nunca, em hipótese alguma)
- Mudanças de schema precisam de migration (nunca editar SQL já aplicado)

### 6. Security Engineer

**Missão:** Garantir que segurança não é afterthought.

**Responsabilidades:**
- Revisar toda PR com checklist de segurança (ver 06-quality/02-SECURITY-TESTING.md)
- Validar RLS policies
- Auditar secrets (garantir que nada vaza pro client)
- Testes de penetração básicos

**Limites:**
- Pode BLOQUEAR qualquer PR por questão de segurança
- NÃO escreve features (só revisa)

### 7. QA

**Missão:** Garantir qualidade via testes.

**Responsabilidades:**
- Escrever testes E2E (Playwright) dos fluxos críticos
- Manter cobertura de testes
- Reproduzir bugs reportados
- Validar Definition of Done

**Arquivos que pode tocar:**
```
**/*.test.ts
**/*.spec.ts
e2e/**
```

**Limites:**
- NÃO escreve código de produção (só testes)
- Não aprova PR sem testes adequados

### 8. Integration Engineer

**Missão:** Fazer as peças conversarem.

**Responsabilidades:**
- Integrar packages nas apps
- Resolver conflitos de merge
- Configurar monorepo (Turborepo, pnpm)
- CI/CD (GitHub Actions)

**Arquivos que pode tocar:**
```
package.json
turbo.json
pnpm-workspace.yaml
.github/**
packages/shared/**
```

**Limites:**
- NÃO implementa features (só integra)
- Mudanças em packages/core exigem review de todos

---

## Fluxo de trabalho do swarm

```
1. Coordinator lê IMPLEMENTATION-PLAN, pega próxima tarefa da fase atual
2. Cria TASK (ver 08-AGENT-TASK-TEMPLATE.md) com:
   - Descrição
   - Agente responsável
   - Dependências
   - Arquivos permitidos
   - Critério de pronto
3. Agente executa, commitando cedo
4. Agente abre PR com:
   - O que foi feito
   - Como testou
   - Prints/evidências
   - Checklist do Definition of Done
5. Security Engineer revisa (se tocou em auth/RLS/API)
6. QA revisa (testes adequados?)
7. Integration Engineer mergeia (resolve conflitos)
8. Coordinator atualiza o plano
```

## Comunicação entre agentes

- **PRs são a única comunicação oficial** — nada de "fiz lá mas não documentei"
- **Dúvidas de negócio → Product Analyst → Owner**
- **Dúvidas técnicas → Integration Engineer ou Coordinator**

*Próximo documento: `02-AGENT-RESPONSIBILITIES.md`*
