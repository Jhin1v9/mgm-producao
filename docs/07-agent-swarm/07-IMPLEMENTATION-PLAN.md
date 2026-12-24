# 07-IMPLEMENTATION-PLAN.md — Plano de Implementação

> **Status:** ⚠️ HISTÓRICO — SUBSTITUÍDO, não executar
> **Última atualização:** 2026-12-25
> **Versão:** 1.0.0
>
> **Documento substituído (decisão owner 2026-12-25).** O plano oficial de execução
> é `AGENT-EXECUTION-PLAN.md` (8 fases, separação de autoridade
> Swarm/Architect/OWNER). Não seguir as fases deste documento — divergências:
> fases 0–5 antigas, papéis antigos (Product Analyst, Coordenador, Backend Dev,
> QA Engineer), Fase 0 começando por documentação/monorepo.
>
> Conteúdo preservado como referência histórica — não apagar. Decisões e critérios
> aqui descritos têm valor histórico, mas o contrato de execução vigente é o
> AGENT-EXECUTION-PLAN.md.

---

## 1. FASES E TAREFAS

### FASE 0 — Documentação (Semana 1)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 0.1 | Revisar PRD com owner | Product Analyst | — | Owner aprova |
| 0.2 | Revisar decisões técnicas | Coordenador | 0.1 | Owner aprova |
| 0.3 | Revisar design system | Product Analyst | 0.1 | Owner aprova |
| 0.4 | Revisar arquitetura | Coordenador | 0.2 | Owner aprova |
| 0.5 | Revisar schema do banco | Backend Dev | 0.2 | Owner aprova |
| 0.6 | Revisar plano de testes | QA Engineer | 0.4 | Owner aprova |
| 0.7 | Revisar plano de agentes | Coordenador | 0.4 | Owner aprova |

### FASE 1 — Setup + Autenticação (Semana 2)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 1.1 | Setup monorepo (pnpm, Turborepo) | Integration | 0.7 | Build passa |
| 1.2 | Setup Supabase (projeto, migrations) | Backend Dev | 1.1 | Migrations rodam |
| 1.3 | Implementar RLS | Backend Dev | 1.2 | Testes de RLS passam |
| 1.4 | Implementar WebAuthn registro | Backend Dev | 1.3 | Registro funciona |
| 1.5 | Implementar WebAuthn autenticação | Backend Dev | 1.4 | Login com biometria funciona |
| 1.6 | Tela de login (Operator) | Operator Dev | 1.5 | Login funciona no browser |
| 1.7 | Tela de login (Admin) | Supervisor Dev | 1.5 | Login funciona no browser |
| 1.8 | Cadastro de usuário | Operator Dev | 1.3 | Cadastro cria pendente |
| 1.9 | Aprovação de cadastro | Supervisor Dev | 1.8 | Admin aprova |

### FASE 2 — Operator Core (Semana 3)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 2.1 | Tela de produção (3 botões) | Operator Dev | 1.6 | Tela renderiza |
| 2.2 | Registro de peça boa | Operator Dev | 2.1 | Registro funciona |
| 2.3 | Optimistic UI | Operator Dev | 2.2 | Feedback < 100ms |
| 2.4 | Modal defeito/retrabalho | Operator Dev | 2.1 | Modal abre |
| 2.5 | Captura de foto | Operator Dev | 2.4 | Foto capturada e comprimida |
| 2.6 | Registro de defeito | Operator Dev | 2.5 | Defeito registrado com foto |
| 2.7 | Histórico do dia | Operator Dev | 2.2 | Histórico mostra registros |
| 2.8 | IndexedDB (offline) | Operator Dev | 2.2 | Funciona sem internet |
| 2.9 | Sync offline | Operator Dev | 2.8 | Sincroniza quando online |

### FASE 3 — Supervisor Core (Semana 4)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 3.1 | Layout admin (sidebar, header) | Supervisor Dev | 1.7 | Layout renderiza |
| 3.2 | Dashboard básico (OEE, produção) | Supervisor Dev | 3.1 | Dashboard mostra dados |
| 3.3 | Pareto de perdas | Supervisor Dev | 3.2 | Pareto renderiza |
| 3.4 | Gestão de dispositivos | Supervisor Dev | 3.1 | Lista dispositivos |
| 3.5 | Aprovar/bloquear dispositivo | Supervisor Dev | 3.4 | Ações funcionam |
| 3.6 | Lista de equipe | Supervisor Dev | 3.1 | Lista usuários |
| 3.7 | Realtime (WebSocket) | Supervisor Dev | 3.2 | Atualiza em tempo real |

### FASE 4 — Soldador Core (Semana 5)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 4.1 | Criar peça (foto + nome) | Soldador Dev | 1.6 | Peça criada |
| 4.2 | Criar utillaje | Soldador Dev | 4.1 | Utillaje criado |
| 4.3 | Fila de defeitos para análise | Soldador Dev | 4.1 | Defeitos aparecem |
| 4.4 | Análise de defeito (foto) | Soldador Dev | 4.3 | Análise registrada |
| 4.5 | Reparo de peça | Soldador Dev | 4.4 | Reparo registrado |
| 4.6 | Marcar falso positivo | Soldador Dev | 4.4 | Falso positivo funciona |

### FASE 5 — Mantimento (Semana 6)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 5.1 | Botão "Pedir Ajuda" na tela de produção | Operator Dev | 2.1 | Botão renderiza |
| 5.2 | Tela de solicitação (tipo + detalhes + foto) | Operator Dev | 5.1 | Solicitação enviada |
| 5.3 | Tabela maintenance_requests + RLS | Backend Dev | 5.2 | Migration aplica |
| 5.4 | View do Mantimento (fila de solicitações) | Operator Dev | 5.3 | Fila renderiza |
| 5.5 | Aceitar solicitação (timestamp) | Operator Dev | 5.4 | Aceite registrado |
| 5.6 | Resolver solicitação (timestamp + nota) | Operator Dev | 5.5 | Resolução registrada |
| 5.7 | Notificações (push + feed Supervisor) | Integration | 5.5 | Notificações chegam |
| 5.8 | Métricas de tempo (resposta/resolução/total) | Supervisor Dev | 5.6 | Métricas no dashboard |
| 5.9 | Cálculo média móvel de ciclo por peça | Backend Dev | 2.2 | Média calculada |
| 5.10 | Detecção automática de parada inusual | Backend Dev | 5.9 | Anomalia detectada |
| 5.11 | Alertas ATENÇÃO/ALERTA/CRÍTICO | Operator Dev | 5.10 | Alertas disparam |
| 5.12 | Tela de resposta do operário | Operator Dev | 5.11 | Operário responde |
| 5.13 | Escalação automática pro mantimento | Integration | 5.11 | Escalação funciona |

### FASE 6 — Polish (Semana 7-8)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 4.1 | Dark mode | Operator + Admin | 2.1, 3.1 | Tema alterna |
| 4.2 | i18n completo | Operator + Admin | 2.1, 3.1 | PT/ES/CA funcionam |
| 4.3 | PWA instalável | Operator Dev | 2.9 | Instala no celular |
| 4.4 | Performance | Integration | 4.1 | Lighthouse > 90 |
| 4.5 | Acessibilidade | QA | 4.1 | axe DevTools sem erros |
| 4.6 | Testes E2E | QA | 4.1 | Fluxos críticos passam |

### FASE 7 — Expansão (Mês 3+)

| # | Tarefa | Responsável | Dependência |
|---|---|---|---|
| 5.1 | Integração FANUC (piloto) | Integration | 4.6 |
| 5.2 | Multi-fábrica | Backend Dev | 4.6 |
| 5.3 | Relatórios avançados | Supervisor Dev | 4.6 |
| 5.4 | Notificações push | Operator Dev | 4.6 |

---

## 2. DEPENDÊNCIAS

```
0.1 ──► 0.2 ──► 0.4 ──► 0.6
           │       │
           ▼       ▼
          0.3     0.7 ──► 1.1 ──► 1.2 ──► 1.3 ──► 1.4 ──► 1.5 ──► 1.6 ──► 2.1
                                                   │               │
                                                   ▼               ▼
                                                  1.7 ──► 3.1 ◄────┘
                                                           │
                    ┌──────────────────────────────────────┤
                    │                                      │
                    ▼                                      ▼
              2.2 ──► 2.3                              3.2 ──► 3.3
               │                                          │
              2.4 ──► 2.5 ──► 2.6                        3.4 ──► 3.5
               │                                          │
              2.7                                        3.6
               │                                          │
              2.8 ──► 2.9                                3.7
               │                                          │
               └──────────────┬───────────────────────────┘
                              │
                              ▼
                            4.1 ──► 4.2 ──► 4.3 ──► 4.4 ──► 4.5 ──► 4.6
                                                                    │
                                                                    ▼
                                                              5.1, 5.2, ...
```

---

## 3. CRITÉRIOS DE LIBERAÇÃO

| Fase | Libera quando |
|---|---|
| Fase 0 | Owner aprova toda documentação |
| Fase 1 | Login com biometria funciona em staging |
| Fase 2 | Operator registra produção offline e sincroniza |
| Fase 3 | Supervisor vê dashboard em tempo real |
| Fase 4 | Lighthouse > 90, testes > 80%, acessibilidade OK |
| Fase 5 | 1 máquina integrada, ROI positivo |

---

## 4. RISCOS E MITIGAÇÕES

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| WebAuthn complexo | Alta | Alto | Prototipar primeiro, iterar |
| Offline sync difícil | Alta | Alto | Começar simples, melhorar |
| Supabase limits | Média | Médio | Monitorar, escalar |
| Tempo estimado errado | Alta | Médio | Buffer de 50% |
| Conflito entre agentes | Média | Médio | Coordenador resolve |

---

## 5. REFERÊNCIAS CRUZADAS

| Documento | Relação |
|---|---|
| `04-ROADMAP.md` | Visão de alto nível |
| `06-DEFINITION-OF-DONE.md` | Quando tarefa está pronta |
| `08-AGENT-TASK-TEMPLATE.md` | Como distribuir tarefas |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
*Próximo documento: `08-AGENT-TASK-TEMPLATE.md`*
