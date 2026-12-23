# INDEX.md — Índice da Documentação Tasukete Robots

> **Ponto de entrada.** Toda a documentação linka daqui.
> **Última atualização:** 2026-12-23

---

## Como usar esta documentação

| Se você é... | Comece por... |
|---|---|
| **Agente do swarm** | `AGENTS.md` (raiz) → `07-agent-swarm/09-QUICK-START.md` |
| **Dev humano** | `README.md` (raiz) → `00-foundation/` |
| **Owner (decisões)** | `DECISIONS-PENDING.md` → `00-foundation/01-PROJECT-DECISIONS.md` |
| **Designer** | `02-experience/01-DESIGN-SYSTEM.md` |
| **Equipe da fábrica (ES)** | `GLOSSARY-ES.md` |

---

## Arquivos de raiz (docs/)

| Doc | O que é |
|---|---|
| [INDEX](INDEX.md) | Este arquivo — índice mestre |
| [DECISIONS-PENDING](DECISIONS-PENDING.md) | 4 decisões — ✅ TODAS APROVADAS 2026-12-22 |
| [DECISIONS-ALIGNED](DECISIONS-ALIGNED.md) | **4 alinhamentos críticos pré-Fase 0** | ✅ CONFIRMADO |
| [HARDWARE-INVENTORY](HARDWARE-INVENTORY.md) | **Inventário técnico de hardware** | EM VALIDAÇÃO |
| [INDUSTRIAL-INTEGRATION-SPEC](INDUSTRIAL-INTEGRATION-SPEC.md) | **Especificação de integração industrial** | EM VALIDAÇÃO |
| [CONFLICTS-RESOLUTION](CONFLICTS-RESOLUTION.md) | Conflitos documentados e resoluções |
| [GLOSSARY-ES](GLOSSARY-ES.md) | Glossário em espanhol pra fábrica |
| [manifest](manifest.json) | Índice estruturado com status de cada doc |
| [MANIFESTO-COMPLETO](MANIFESTO-COMPLETO.md) | **MANIFESTO — tudo que terá no app** | REVISÃO DO OWNER |
| [PLANO](PLANO.md) | Plano original (2026-12-19) — visão inicial | Referência histórica |
| [PLANO-COPIA-NEXO](PLANO-COPIA-NEXO.md) | Componentes a copiar do Nexo Workspace | Implementar UI |

## ⭐ MANIFESTO-COMPLETO

**[MANIFESTO-COMPLETO.md](MANIFESTO-COMPLETO.md)** — Lista completa de todas as 200+ funcionalidades do sistema, organizadas por app e categoria. **Comece por aqui pra revisar.**

---

## 00-foundation — Fundação

| Doc | O que é | Quando ler |
|---|---|---|
| [00-PROJECT-OVERVIEW](00-foundation/00-PROJECT-OVERVIEW.md) | Visão geral do projeto | Sempre primeiro |
| [01-PROJECT-DECISIONS](00-foundation/01-PROJECT-DECISIONS.md) | ADRs 001-008 | Antes de questionar arquitetura |
| [02-GLOSSARY](00-foundation/02-GLOSSARY.md) | Glossário do domínio | Dúvida de termo |
| [03-SYSTEM-BOUNDARIES](00-foundation/03-SYSTEM-BOUNDARIES.md) | Dentro/fora de escopo | Antes de propor feature |

## 01-product — Produto

| Doc | O que é | Quando ler |
|---|---|---|
| [01-PRODUCT-REQUIREMENTS](01-product/01-PRODUCT-REQUIREMENTS.md) | FRs e NFRs completos | Antes de implementar qualquer feature |
| [02-FEATURES-CATALOG](01-product/02-FEATURES-CATALOG.md) | Catálogo de features por app | Planejamento de sprint |
| [03-USER-ROLES-PERMISSIONS](01-product/03-USER-ROLES-PERMISSIONS.md) | Papéis e matriz de permissões | Auth/RLS |
| [04-USER-FLOWS](01-product/04-USER-FLOWS.md) | Fluxos ASCII | Implementar fluxo novo |
| [05-BUSINESS-RULES](01-product/05-BUSINESS-RULES.md) | Regras de negócio | Validar lógica |
| [06-ACCEPTANCE-CRITERIA](01-product/06-ACCEPTANCE-CRITERIA.md) | Gherkin | Escrever testes |

## 02-experience — Experiência

| Doc | O que é | Quando ler |
|---|---|---|
| [01-DESIGN-SYSTEM](02-experience/01-DESIGN-SYSTEM.md) | Tokens CSS, componentes | Qualquer UI |
| [02-OPERATOR-PWA](02-experience/02-OPERATOR-PWA.md) | Telas mobile | Feature do Operator |
| [03-SUPERVISOR-DESKTOP](02-experience/03-SUPERVISOR-DESKTOP.md) | Telas desktop | Feature do Admin |
| [04-I18N-ACCESSIBILITY](02-experience/04-I18N-ACCESSIBILITY.md) | i18n + a11y | Strings novas |
| [05-OPERATOR-MESAS](02-experience/05-OPERATOR-MESAS.md) | Interface por mesa + defeitos | Multi-mesa, peça boa/ruim |
| [06-SOLDADOR-APP](02-experience/06-SOLDADOR-APP.md) | App completo do soldador | Soldador, utillajes, biblioteca |
| [07-CHEFE-DE-FABRICA-APP](02-experience/07-CHEFE-DE-FABRICA-APP.md) | App completo do chefe de fábrica | chefe de fábrica, pedidos, prioridades |
| [08-MANTIMENTO](02-experience/08-MANTIMENTO.md) | Modo Rolê Mantimento — solicitação, aceite, resolução | Máquina parada, pedido de ajuda |
| [09-DETECCAO-ANOMALIA](02-experience/09-DETECCAO-ANOMALIA.md) | Detecção de parada inusual — aprendizado adaptativo | Alertas de parada, referência móvel |
| [10-REVISAO-TECNICA-V2](02-experience/10-REVISAO-TECNICA-V2.md) | Revisão técnica sênior — estados, proteções, métricas | Validação da detecção |
| [FLUXO-ANOMALIA](02-experience/FLUXO-ANOMALIA.md) | Fluxo confirmado SIM/NÃO + validação humana | Implementar detecção |
| [11-FALTA-MATERIAL](02-experience/11-FALTA-MATERIAL.md) | Falta de material — identificação visual, biblioteca, fotos | Material acabou, componentes |
| [12-FLUXO-ETAPAS](02-experience/12-FLUXO-ETAPAS.md) | Fluxo entre etapas — contadores independentes, composição, retrabalho | Produção entre etapas, subconjuntos |
| [09-PROGRAM-INTELLIGENCE](02-experience/09-PROGRAM-INTELLIGENCE.md) | Editor FANUC + identificação de pontos + fotos | Program Intelligence, VS Code + Teach Pendant |
| [10-LUNA-AI-SPEC](02-experience/10-LUNA-AI-SPEC.md) | **Especificação funcional completa** Luna AI + Owner Program Intelligence | **ESPECIFICAÇÃO OFICIAL** |

## 03-architecture — Arquitetura

| Doc | O que é | Quando ler |
|---|---|---|
| [01-TECHNICAL-ARCHITECTURE](03-architecture/01-TECHNICAL-ARCHITECTURE.md) | Stack e decisões macro | Setup inicial |
| [02-MONOREPO-STRUCTURE](03-architecture/02-MONOREPO-STRUCTURE.md) | Árvore do monorepo | Criar arquivo novo |
| [03-FRONTEND-ARCHITECTURE](03-architecture/03-FRONTEND-ARCHITECTURE.md) | Padrões Vue/Pinia | Componente novo |
| [04-BACKEND-ARCHITECTURE](03-architecture/04-BACKEND-ARCHITECTURE.md) | Edge Functions + SQL resumido | Function/migration nova |
| [05-API-CONTRACTS](03-architecture/05-API-CONTRACTS.md) | Contratos de API | Integrar com backend |
| [06-PWA-ARCHITECTURE](03-architecture/06-PWA-ARCHITECTURE.md) | Service worker, IndexedDB | Lógica offline |

## 04-data-security — Dados e Segurança

| Doc | O que é | Quando ler |
|---|---|---|
| [01-DATABASE-SCHEMA](04-data-security/01-DATABASE-SCHEMA.md) | Schema completo (11 tabelas) | Query/migration nova |
| [02-AUTHENTICATION-SECURITY](04-data-security/02-AUTHENTICATION-SECURITY.md) | Auth, RLS, PIN | Auth/segurança |
| [03-MULTI-FACTORY-STRATEGY](04-data-security/03-MULTI-FACTORY-STRATEGY.md) | Isolamento por factory | Query com factory_id |
| [04-INDUSTRIAL-DATA-MODEL](04-data-security/04-INDUSTRIAL-DATA-MODEL.md) | Ciclo de vida dos dados | Modelar entidade |
| [05-OFFLINE-SYNC-STRATEGY](04-data-security/05-OFFLINE-SYNC-STRATEGY.md) | Sync, idempotência | Lógica offline |
| [06-OFFLINE-FAILURE-SCENARIOS](04-data-security/06-OFFLINE-FAILURE-SCENARIOS.md) | 7 cenários de falha | Tratar erro offline |
| [07-DATA-MIGRATIONS](04-data-security/07-DATA-MIGRATIONS.md) | Workflow de migrations | Migration nova |

## 05-operations — Operações

| Doc | O que é | Quando ler |
|---|---|---|
| [01-DEPLOYMENT-DEVOPS](05-operations/01-DEPLOYMENT-DEVOPS.md) | Vercel, Supabase, CI/CD | Deploy |
| [02-OBSERVABILITY-LOGGING](05-operations/02-OBSERVABILITY-LOGGING.md) | Logs, métricas | Debug em produção |
| [03-REALTIME-ARCHITECTURE](05-operations/03-REALTIME-ARCHITECTURE.md) | Websockets, canais | Feature realtime |
| [04-INDUSTRIAL-INTEGRATIONS](05-operations/04-INDUSTRIAL-INTEGRATIONS.md) | FANUC, MQTT (fase 2) | Integração industrial |
| [05-FANUC-INTEGRATION](05-operations/05-FANUC-INTEGRATION.md) | **Integração FANUC completa** | Monitoramento tempo real, teach pendant virtual |

## 06-quality — Qualidade

| Doc | O que é | Quando ler |
|---|---|---|
| [01-TESTING-STRATEGY](06-quality/01-TESTING-STRATEGY.md) | Pirâmide de testes | Escrever teste |
| [02-SECURITY-TESTING](06-quality/02-SECURITY-TESTING.md) | Checklist de segurança | Antes de release |
| [03-PERFORMANCE-RELIABILITY](06-quality/03-PERFORMANCE-RELIABILITY.md) | Metas de performance | Otimizar |
| [04-ROADMAP](06-quality/04-ROADMAP.md) | Fases 0-4 | Planejar |

## 07-agent-swarm — Agent Swarm (16 docs)

| Doc | O que é | Quando ler |
|---|---|---|
| [MASTER-PROMPT](07-agent-swarm/MASTER-PROMPT.md) | Prompt mestre pro swarm | INICIAR O SWARM |
| [AGENT-EXECUTION-PLAN](07-agent-swarm/AGENT-EXECUTION-PLAN.md) | **Manual de execução do Swarm** — contrato completo | **ANTES DE INICIAR O SWARM** |
| [01-AGENT-SWARM-ARCHITECTURE](07-agent-swarm/01-AGENT-SWARM-ARCHITECTURE.md) | Os 8 agentes | Entrar no swarm |
| [02-AGENT-RESPONSIBILITIES](07-agent-swarm/02-AGENT-RESPONSIBILITIES.md) | Checklists por agente | Executar tarefa |
| [03-AI-DEVELOPMENT-RULES](07-agent-swarm/03-AI-DEVELOPMENT-RULES.md) | 10 regras de ouro | SEMPRE |
| [04-CODING-STANDARDS](07-agent-swarm/04-CODING-STANDARDS.md) | Padrões TS/Vue/SQL | Escrever código |
| [05-GIT-WORKFLOW](07-agent-swarm/05-GIT-WORKFLOW.md) | Branches, commits, PRs | Commitar |
| [06-DEFINITION-OF-DONE](07-agent-swarm/06-DEFINITION-OF-DONE.md) | DoD | Fechar tarefa |
| [07-IMPLEMENTATION-PLAN](07-agent-swarm/07-IMPLEMENTATION-PLAN.md) | Fases 0-5 com tarefas | Próxima tarefa |
| [08-AGENT-TASK-TEMPLATE](07-agent-swarm/08-AGENT-TASK-TEMPLATE.md) | Template de tarefa | Criar tarefa |
| [09-QUICK-START](07-agent-swarm/09-QUICK-START.md) | Guia rápido de setup | PRIMEIRO DIA |
| [10-TROUBLESHOOTING](07-agent-swarm/10-TROUBLESHOOTING.md) | Problemas comuns | Quando travar |
| [11-FAQ](07-agent-swarm/11-FAQ.md) | Perguntas frequentes | Antes de perguntar |
| [12-EXAMPLES](07-agent-swarm/12-EXAMPLES.md) | Código pronto copiar | Implementar |
| [13-CODE-REVIEW-CHECKLIST](07-agent-swarm/13-CODE-REVIEW-CHECKLIST.md) | Checklist de revisão | Revisar PR |
| [14-DATABASE-SEED](07-agent-swarm/14-DATABASE-SEED.md) | Seed data completo | Setup do banco |
| [08-INITIAL-SETUP](07-agent-swarm/08-INITIAL-SETUP.md) | Setup inicial + owner pré-criado | Primeiro deploy |

---

## Decisões pendentes do owner

**Ver `DECISIONS-PENDING.md`** — 4 decisões bloqueando:
1. Estrutura do monorepo
2. Stack mobile
3. Idioma padrão desktop
4. PWA agora ou fase 2

## Status da documentação

- [x] Fundação (4 docs)
- [x] Produto (6 docs)
- [x] Experiência (13 docs — MANTIMENTO, DETECÇÃO ANOMALIA, REVISÃO TÉCNICA V2, FLUXO ANOMALIA, FALTA MATERIAL, FLUXO ETAPAS ✅ APROVADO, LUNA AI)
- [x] Arquitetura (6 docs)
- [x] Dados/Segurança (7 docs)
- [x] Operações (5 docs — incluindo FANUC-INTEGRATION)
- [x] Qualidade (4 docs)
- [x] Agent Swarm (16 docs — incluindo MASTER-PROMPT, QUICK-START, TROUBLESHOOTING, FAQ, EXAMPLES, REVIEW, SEED, INITIAL-SETUP)
- [x] Raiz do docs/ (INDEX, DECISIONS-PENDING, CONFLICTS-RESOLUTION, GLOSSARY-ES, manifest)
- [x] Raiz do repo (README, AGENTS, CONTRIBUTING, CHANGELOG, .env.example)

**Total: 58 documentos + 5 arquivos de raiz + 5 arquivos de raiz do docs/ = 68 arquivos**

---

## 🎮 MOCK DEMO

| Arquivo | Descrição |
|---|---|
| [mock/app.html](./mock/app.html) | **App completo** — Todas as telas, enterprise, SVGs |
| [mock/index.html](./mock/index.html) | Teach Pendant Virtual — 3 robôs FANUC com animações |

**Acesso:** Abrir `docs/mock/app.html` no navegador ou via GitHub Pages

**Funcionalidades do App:**
- Login com matrícula + PIN
- Dashboard com métricas em tempo real
- Monitoramento de 3 robôs FANUC
- Gestão de produção, peças, defeitos
- Controle de mesas e pessoal
- Relatórios e configurações
- Design enterprise dark mode
- SVGs personalizados (sem emojis)
