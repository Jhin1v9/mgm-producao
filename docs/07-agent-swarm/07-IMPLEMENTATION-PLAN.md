# 07-IMPLEMENTATION-PLAN.md — Plano de Implementação

> **Status:** CONFIRMADO
> **Última atualização:** 2026-12-22
> **Versão:** 1.1.0

---

## 0. VISÃO GERAL

**3 apps separadas, integradas via Supabase Realtime:**

| App | Plataforma | Público | Prioridade |
|---|---|---|---|
| Operator | Mobile PWA | Operários (~10-20) | P1 — core do sistema |
| Soldador | Mobile PWA | Soldador (1-2) | P2 — depende de peças existirem |
| Admin | Desktop Web | Owner + Chefe de Fábrica | P1 — visão em tempo real |

---

## 1. FASES E TAREFAS

### FASE 0 — Setup (Semana 1)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 0.1 | Setup monorepo (pnpm, Turborepo) | Integration | — | Build passa |
| 0.2 | Estrutura apps/operator + apps/soldador + apps/supervisor | Integration | 0.1 | Pastas criadas |
| 0.3 | Setup Supabase (projeto, migrations) | Backend Dev | 0.1 | Migrations rodam |
| 0.4 | Design tokens (CSS variables) | Integration | 0.2 | Tokens aplicáveis |
| 0.5 | CI/CD básico (GitHub Actions) | Integration | 0.1 | Test + build passam |

### FASE 1 — Autenticação (Semana 2)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 1.1 | Implementar RLS | Backend Dev | 0.3 | Testes de RLS passam |
| 1.2 | Auth matrícula+PIN | Backend Dev | 1.1 | Login funciona |
| 1.3 | WebAuthn registro | Backend Dev | 1.2 | Registro funciona |
| 1.4 | WebAuthn autenticação | Backend Dev | 1.3 | Login com biometria funciona |
| 1.5 | Tela login (Operator) | Operator Dev | 1.2 | Login no browser |
| 1.6 | Tela login (Soldador) | Soldador Dev | 1.2 | Login no browser |
| 1.7 | Tela login (Admin) | Supervisor Dev | 1.2 | Login no browser |
| 1.8 | Cadastro de usuário | Operator Dev | 1.1 | Cadastro cria pendente |
| 1.9 | Aprovação de cadastro | Supervisor Dev | 1.8 | Admin aprova |

### FASE 2 — Operator Core (Semana 3)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 2.1 | Tela de produção (3 botões) | Operator Dev | 1.5 | Tela renderiza |
| 2.2 | Registro de peça boa | Operator Dev | 2.1 | Registro funciona |
| 2.3 | Optimistic UI | Operator Dev | 2.2 | Feedback < 100ms |
| 2.4 | Modal defeito/retrabalho | Operator Dev | 2.1 | Modal abre |
| 2.5 | Captura de foto | Operator Dev | 2.4 | Foto capturada e comprimida |
| 2.6 | Registro de defeito | Operator Dev | 2.5 | Defeito registrado com foto |
| 2.7 | Histórico do dia | Operator Dev | 2.2 | Histórico mostra registros |
| 2.8 | IndexedDB (offline) | Operator Dev | 2.2 | Funciona sem internet |
| 2.9 | Sync offline | Operator Dev | 2.8 | Sincroniza quando online |

### FASE 3 — Admin Core (Semana 4)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 3.1 | Layout admin (sidebar, header) | Supervisor Dev | 1.7 | Layout renderiza |
| 3.2 | Dashboard básico (OEE, produção) | Supervisor Dev | 3.1 | Dashboard mostra dados |
| 3.3 | Pareto de perdas | Supervisor Dev | 3.2 | Pareto renderiza |
| 3.4 | Gestão de dispositivos | Supervisor Dev | 3.1 | Lista dispositivos |
| 3.5 | Aprovar/bloquear dispositivo | Supervisor Dev | 3.4 | Ações funcionam |
| 3.6 | Lista de equipe | Supervisor Dev | 3.1 | Lista usuários |
| 3.7 | Realtime (WebSocket) | Supervisor Dev | 3.2 | Atualiza em tempo real |
| 3.8 | Feed de atividade | Supervisor Dev | 3.1 | Feed mostra ações |

### FASE 4 — Soldador Core (Semana 5)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 4.1 | Criar peça (foto + nome) | Soldador Dev | 1.6 | Peça criada |
| 4.2 | Criar utillaje | Soldador Dev | 4.1 | Utillaje criado |
| 4.3 | Fila de defeitos para análise | Soldador Dev | 4.1 | Defeitos aparecem |
| 4.4 | Análise de defeito (foto) | Soldador Dev | 4.3 | Análise registrada |
| 4.5 | Reparo de peça | Soldador Dev | 4.4 | Reparo registrado |
| 4.6 | Marcar falso positivo | Soldador Dev | 4.4 | Falso positivo funciona |

### FASE 5 — Integração entre apps (Semana 6)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 5.1 | Notificação de defeito → Soldador | Integration | 2.6, 4.3 | Notificação chega |
| 5.2 | Peça criada → disponível no Operator | Integration | 4.1, 2.1 | Peça aparece no Operator |
| 5.3 | Pedido do chefe → notificação Operator | Integration | 3.8, 2.1 | Pedido chega |
| 5.4 | Mesa parada → status no Operator | Integration | 3.1, 2.1 | Status atualiza |
| 5.5 | Análise de defeito → histórico no Admin | Integration | 4.4, 3.8 | Histórico atualiza |

### FASE 6 — Polish (Semana 7-8)

| # | Tarefa | Responsável | Dependência | Critério de pronto |
|---|---|---|---|---|
| 6.1 | Dark mode (3 apps) | Todos | 2.1, 3.1, 4.1 | Tema alterna |
| 6.2 | i18n completo (ES/PT/CA) | Todos | 2.1, 3.1, 4.1 | Idiomas funcionam |
| 6.3 | PWA instalável (Operator) | Operator Dev | 2.9 | Instala no celular |
| 6.4 | Performance | Integration | 6.1 | Lighthouse > 90 |
| 6.5 | Acessibilidade | QA | 6.1 | axe DevTools sem erros |
| 6.6 | Testes E2E | QA | 6.1 | Fluxos críticos passam |

### FASE 7 — Expansão (Mês 3+)

| # | Tarefa | Responsável | Dependência |
|---|---|---|---|
| 7.1 | Integração FANUC (piloto) | Integration | 6.6 |
| 7.2 | Multi-fábrica | Backend Dev | 6.6 |
| 7.3 | Relatórios avançados | Supervisor Dev | 6.6 |
| 7.4 | Notificações push | Operator Dev | 6.6 |

---

## 2. DEPENDÊNCIAS

```
0.1 ──► 0.2 ──► 0.4
0.1 ──► 0.3 ──► 1.1 ──► 1.2 ──► 1.3 ──► 1.4
                         │       │       │
                         ▼       ▼       ▼
                        1.5     1.6     1.7
                         │       │       │
                         ▼       ▼       ▼
                    ┌─────────────────────────┐
                    │   FASES 2, 3, 4        │
                    │   (podem rodar em      │
                    │    paralelo após       │
                    │    auth funcionar)     │
                    └─────────────────────────┘
```

---

## 3. CRITÉRIOS DE LIBERAÇÃO

| Fase | Libera quando |
|---|---|
| Fase 0 | Monorepo builda, CI passa |
| Fase 1 | Login com matrícula+PIN funciona em staging |
| Fase 2 | Operator registra produção offline e sincroniza |
| Fase 3 | Supervisor vê dashboard em tempo real |
| Fase 4 | Soldador cria peça e analisa defeito |
| Fase 5 | Eventos fluem entre os 3 apps em tempo real |
| Fase 6 | Lighthouse > 90, testes > 80%, acessibilidade OK |
| Fase 7 | 1 máquina integrada, ROI positivo |

---

## 4. RISCOS E MITIGAÇÕES

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| WebAuthn complexo | Alta | Alto | Prototipar primeiro, iterar |
| Offline sync difícil | Alta | Alto | Começar simples, melhorar |
| Supabase limits | Média | Médio | Monitorar, escalar |
| Tempo estimado errado | Alta | Médio | Buffer de 50% |
| Conflito entre agentes | Média | Médio | Coordenador resolve |
| 3 apps = mais complexidade | Alta | Médio | Packages compartilhados, design tokens |

---

## 5. REFERÊNCIAS CRUZADAS

| Documento | Relação |
|---|---|
| `04-ROADMAP.md` | Visão de alto nível |
| `06-DEFINITION-OF-DONE.md` | Quando tarefa está pronta |
| `08-AGENT-TASK-TEMPLATE.md` | Como distribuir tarefas |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
