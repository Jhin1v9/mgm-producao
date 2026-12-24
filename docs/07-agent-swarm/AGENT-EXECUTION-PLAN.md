# AGENT-EXECUTION-PLAN.md — Manual de Execução do Agent Swarm

> **Status:** ✅ APROVADO — contrato de execução
> **Última atualização:** 2026-12-25
> **Regra de ouro:** o owner define o produto. A documentação define o contrato. O Swarm constrói. Os testes comprovam.

---

## 1. Visão geral

| Fase | Estado | Descrição |
|---|---|---|
| **Preparação** | ✅ CONCLUÍDA | Documentação funcional + contrato de qualidade + arquitetura + migração 0001 criada (não validada por execução) |
| **Execução Swarm** | ⏳ AGUARDANDO | Implementação automatizada ponta a ponta |
| **Validação** | ⏳ PENDENTE | 125 testes do TEST-PLAN (documentados, não executados) + E2E + aceite do owner |

---

## 2. Agentes e responsabilidades

| Agente | Responsabilidade | Documentos obrigatórios |
|---|---|---|
| **Architect** | Arquitetura geral, coordenação entre agentes, resolução de conflitos, **aprovação técnica de PRs** — **sem autoridade de merge em `main`** | `00-PROJECT-OVERVIEW.md`, `01-TECHNICAL-ARCHITECTURE.md`, `02-MONOREPO-STRUCTURE.md` |
| **Database** | PostgreSQL, Supabase, RLS, migrações, triggers, views | `01-DATABASE-SCHEMA.md`, `12-FLUXO-ETAPAS.md` |
| **Security** | Auth, permissões, auditoria, proteção de credenciais | `03-USER-ROLES-PERMISSIONS.md`, `01-DATABASE-SCHEMA.md` (RLS) |
| **Operator** | PWA dos operadores (mobile, offline-first) | `02-OPERATOR-PWA.md`, `05-OPERATOR-MESAS.md`, `01-DESIGN-SYSTEM.md` |
| **Soldador** | App dos soldadores | `06-SOLDADOR-APP.md`, `01-DESIGN-SYSTEM.md` |
| **Supervisor** | Painel de gestão (desktop, realtime) | `03-SUPERVISOR-DESKTOP.md`, `07-CHEFE-DE-FABRICA-APP.md`, `01-DESIGN-SYSTEM.md` |
| **QA** | Testes automatizados, validação, cobertura | `TEST-PLAN.md`, `03-quality/` |
| **Integration** | Sync offline, API, tempo real (FANUC: fase futura) | `06-PWA-ARCHITECTURE.md`, `05-API-CONTRACTS.md`, `INDUSTRIAL-INTEGRATION-SPEC.md` |

---

## 3. Ordem obrigatória das fases

```
FASE 1: Fundação (Database + Security)
   ├── Migrações 0001-0009
   ├── Roles, RLS, funções, triggers
   ├── Seed data
   └── pgTAP (testes de banco do TEST-PLAN)

FASE 2: Packages (Architect)
   ├── packages/core (tipos, constants, utils)
   ├── packages/database (client Supabase)
   ├── packages/auth (login matrícula+PIN)
   ├── packages/validation (Zod schemas)
   └── packages/design-tokens

FASE 3: Edge Functions (Integration)
   ├── login-operator
   ├── register-production
   ├── sync-batch
   └── calculate-oee

FASE 4: apps/operator (Operator + QA)
   ├── Login, Home, Scanner
   ├── Production, History, Settings
   ├── Offline (Dexie.js)
   └── Testes E2E

FASE 5: apps/soldador (Soldador + QA)
   ├── Criar peça, Criar utillaje
   ├── Fila de defeitos, Analisar
   └── Reparar, Histórico

FASE 6: apps/supervisor (Supervisor + QA)
   ├── Dashboard realtime
   ├── Produção, Paradas, Operadores
   ├── Dispositivos, Turnos, Relatórios
   └── Gráficos OEE, galeria de fotos

FASE 7: Integração (Integration + QA)
   ├── Sync offline (fila, idempotência)
   ├── Tempo real (Realtime subscriptions)
   └── Testes E2E completos

> **FANUC integration:** Fase futura — requer validação de hardware real.
> Não faz parte do MVP. Ver `05-FANUC-INTEGRATION.md` para especificação.

FASE 8: Validação final (QA + Architect)
   ├── 125 casos do TEST-PLAN executados e aprovados, com evidência correspondente à ferramenta e ao tipo de teste definido para cada caso
   ├── Testes E2E passando
   ├── Cobertura ≥ 80%
   └── Aceite do owner
```

---

## 4. Regras industriais INVIOLÁVEIS

| # | Regra | Origem |
|---|---|---|
| 1 | OWNER ≠ CHEFE_FABRICA (dimensões separadas) | DECISIONS-ALIGNED |
| 2 | Zero emojis na UI — Lucide icons | DESIGN-SYSTEM |
| 3 | Light theme como padrão | DESIGN-SYSTEM |
| 4 | Operator nunca penalizado automaticamente | FLUXO-ANOMALIA |
| 5 | SEM controle de estoque (só comunicação) | 11-FALTA-MATERIAL |
| 6 | Cadastro colaborativo (qualquer um cria peças) | 11-FALTA-MATERIAL |
| 7 | Alertas progressivos: Acabando → Acabou → Parada crítica | 11-FALTA-MATERIAL |
| 8 | Pedido colaborativo ("Eu posso buscar!") | 11-FALTA-MATERIAL |
| 9 | 4 conceitos: Produto/Peça fabricável/Etapa/Relacionamento | 12-FLUXO-ETAPAS |
| 10 | Contadores independentes por peça | 12-FLUXO-ETAPAS |
| 11 | Composição N níveis (sem ciclos) | 12-FLUXO-ETAPAS |
| 12 | Privilégio mínimo (só contador é SECURITY DEFINER) | 12-FLUXO-ETAPAS |
| 13 | FKs compostas (factory_id, id) | 12-FLUXO-ETAPAS |
| 14 | Foto obrigatória em componentes | 11-FALTA-MATERIAL |
| 15 | Código interno opcional com anti-duplicata | 11-FALTA-MATERIAL |

---

## 5. Regras de trabalho do Swarm

### Autonomia vs Aprovação — separação de autoridade

| Responsabilidade | Autoridade |
|---|---|
| Desenvolvimento | ✅ Swarm (total) |
| Revisão técnica de código | ✅ Swarm (entre agentes) |
| Abrir PR | ✅ Swarm |
| **Aprovação técnica de PRs** | ✅ **Architect** |
| **Merge em `main`** | ✅ **OWNER** — após aprovação técnica do Architect |
| **Deploy (staging e produção)** | ✅ **OWNER** |
| **Alterar regra industrial** | ✅ **OWNER** |
| Alterar credencial | ✅ Owner |

> **Regras duras:**
> - O **Architect não pode fazer merge em `main` por conta própria** — aprova o PR
>   tecnicamente e o merge só acontece com autorização do OWNER.
> - O **Swarm não faz deploy autónomo** — em nenhum ambiente.
> - **Nenhum agente altera decisões industriais aprovadas** sem autorização
>   explícita do OWNER.
> - **Teste documentado não é teste executado** — evidência de execução é
>   obrigatória antes de declarar qualquer fase concluída.
> - Cada fase respeita a **sequência e os critérios de saída** do plano.

### Git

| Regra | Descrição |
|---|---|
| Branches | `feat/<modulo>-<descricao>` (ex: `feat/database-migrations`) |
| Commits | Conventional commits (`feat:`, `fix:`, `docs:`, `test:`) |
| PRs | Obrigatório pra merge em `main` |
| Reviews | Architect aprova tecnicamente todo PR; **merge executado só pelo OWNER** |
| Proteção | `main` bloqueada pra push direto |

### Isolamento

| Regra | Descrição |
|---|---|
| Arquivos | Cada agente trabalha apenas nos seus arquivos |
| Conflitos | Architect resolve — nunca merge automático |
| Dependências | Só apontar pra baixo (`core ← database ← auth/api`) |
| Simultâneo | Database e Security podem trabalhar juntos na Fase 1 |

### Credenciais

| Regra | Descrição |
|---|---|
| Locais | `.env.local` — nunca commitado |
| Staging | `.env.staging` — nunca commitado |
| Produção | SÓ com autorização explícita do owner |
| Supabase | `service_role` key NUNCA no client |
| PIN/Hash | Server-side apenas (Edge Functions) |

---

## 6. Critérios de conclusão por módulo

| Módulo | Critério de "pronto" |
|---|---|
| **Migração SQL** | Roda sem erro + RLS ativa + pgTAP passando |
| **Edge Function** | Deployada + teste de integração passando |
| **Package** | Build limpo + testes unitários ≥ 80% cobertura |
| **App (tela)** | E2E passando + design system aplicado + offline funcionando |
| **Integração FANUC** | Sinais lidos corretamente + eventos no banco |
| **Módulo completo** | 100% testes P0 do TEST-PLAN passando |

---

## 7. Testes obrigatórios

| Tipo | Quando | Ferramenta |
|---|---|---|
| **pgTAP** | Toda migração SQL | `supabase test db` |
| **Unitário** | Todo package + util | Vitest |
| **Integração** | Toda Edge Function | Vitest + supabase-js |
| **E2E** | Toda tela + fluxo crítico | Playwright |
| **Concorrência** | Triggers + contadores | pgTAP (transações simultâneas) |
| **Segurança** | Toda policy RLS | pgTAP (SEC-01 a SEC-08) |

---

## 8. Proibições explícitas

| # | Proibição | Consequência |
|---|---|---|
| 1 | Declarar tarefa concluída sem evidência (teste, screenshot, log) | Rejeição do PR |
| 2 | Alterar regra industrial inviolável **sem autorização do OWNER** | Rejeição do PR + rollback |
| 3 | Commitar credencial, token, ou senha | Rejeição imediata + rotate |
| 4 | Usar produção pra teste | Bloqueio + revisão de segurança |
| 5 | Criar tabela sem RLS | Rejeição do PR |
| 6 | Função SECURITY DEFINER sem justificativa | Rejeição do PR |
| 7 | Bypassar o TEST-PLAN | Não mergeia |
| 8 | Usar emoji na UI | Rejeição do PR |
| 9 | Apresentar teste **documentado** como teste **executado** | Rejeição do PR |
| 10 | Merge em `main` ou deploy sem autorização do OWNER | Bloqueio + revisão de processo |

---

## 9. Inventário antes da limpeza

Antes de mover/deletar os ~150 arquivos soltos na raiz:

1. Listar todos os arquivos `patch-*.js`, `check-*.js`, `fix-*.js`
2. Verificar se contêm lógica útil (regex, validações, configs)
3. Mover úteis pra `tools/legacy/`
4. Deletar o resto
5. Commitar com mensagem `chore: cleanup — inventário dos arquivos de desenvolvimento`

---

## 10. Comunicação entre agentes

| Canal | Uso |
|---|---|
| **GitHub Issues** | Tarefas, bugs, decisões técnicas |
| **PRs** | Código + revisão + merge |
| **CHANGELOG.md** | Histórico de mudanças |
| **DECISIONS-PENDING.md** | Decisões que precisam do owner |
| **CONFLICTS-RESOLUTION.md** | Conflitos documentados e resoluções |

---

## 11. Primeiro prompt do Swarm

```
Você é o Agent Swarm do TASUKETE ROBOTS.

Sua missão: construir o sistema completo conforme o contrato em docs/.

Comece pela FASE 1:
1. Leia docs/03-architecture/00-PROPOSTA-IMPLEMENTACAO.md
2. Leia docs/04-data-security/01-DATABASE-SCHEMA.md
3. Leia docs/02-experience/12-FLUXO-ETAPAS.md
4. AUDITE a migração existente: supabase/migrations/20231223140000_roles.sql
   - Verifique se está completa e correta
   - Corrija se necessário (não crie versão duplicada)
5. Execute localmente: supabase db reset
6. Verifique: tabelas, funções, roles, políticas RLS criadas
7. Rode os testes pgTAP: supabase test db
8. Apresente evidências (output dos testes + \d+ das tabelas)

Não avance pra Fase 2 sem aprovação do Architect.
```

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
