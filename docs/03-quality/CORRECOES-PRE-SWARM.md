# CORRECOES-PRE-SWARM.md — Relatório de Correções Obrigatórias

> **Status:** 🔴 BLOQUEADOR — executar ANTES de iniciar o Agent Swarm
> **Data:** 2026-12-23
> **Origem:** Revisão do ZIP (78 arquivos Markdown lidos)
> **Regra:** corrigir sem reabrir decisões industriais aprovadas

---

## Resumo executivo

| Área | Problema | Ação |
|---|---|---|
| Autenticação | Login por PIN sem sessão válida | Consolidar fluxo |
| JWT | Claims em `user_metadata` (inseguro) | Mover pra `app_metadata` |
| Multi-factory | 3 conceitos diferentes (user_factories, factory_memberships, profiles.factory_id) | Consolidar em `factory_memberships` |
| system_user | Migração diz service_role, TEST-PLAN espera system_user | Corrigir TEST-PLAN |
| Modelo de dados | 4 modelos sobrepostos (devices/production_records, pieces/manual_productions, products/stages/components, fabricable_pieces/piece_productions) | Consolidar em `fabricable_pieces` |
| Sincronização offline | Contradição: remover vs continuar após 5 falhas | Definir política única |
| Service Worker | Só envia mensagem, não processa fila sozinho | Corrigir arquitetura |
| FANUC | No plano do MVP mas não é requisito v1 | Remover do MVP, marcar como fase futura |
| Qualidade | Boa/Ruim vs Boa/Retrabalho/Ruim/Em dúvida | Atualizar docs antigos |
| Anomalias | 15min fixo vs máximo×3 | FLUXO-ANOMALIA prevalece |
| INDEX.md | Contagem errada, links quebrados | Corrigir |
| ADRs | ADR-005 diz 2 apps, ADR-008 pendente | Atualizar |

---

## Correções por arquivo (ordem de execução)

### FASE A — Fonte de verdade documental

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| A1 | `README.md` | "Duas aplicações" → "Três aplicações (Operator, Soldador, Supervisor)" | P0 |
| A2 | `AGENTS.md` | Atualizar: 3 apps, 0 decisões pendentes, referenciar AGENT-EXECUTION-PLAN.md | P0 |
| A3 | `docs/INDEX.md` | Corrigir contagens reais (78 Markdown, não 58). Corrigir links quebrados (03-SUPERVISOR-DESKTOP → 03-ADMIN-DESKTOP, mock/ → removido) | P0 |
| A4 | `docs/manifest.json` | Atualizar contagem e status de cada doc | P1 |
| A5 | `docs/00-foundation/01-PROJECT-DECISIONS.md` | ADR-005: 2→3 apps. ADR-008: marcar como APROVADO | P0 |
| A6 | `CHANGELOG.md` | Atualizar para refletir arquitetura atual | P1 |
| A7 | `docs/CONFLICTS-RESOLUTION.md` | Marcar conflito modo parceiro como RESOLVIDO | P1 |
| A8 | `docs/FEATURE-MESAS-SUMMARY.md` | Marcar como HISTÓRICO (funcionalidades já na arquitetura principal) | P1 |

### FASE B — Autenticação e segurança

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| B1 | `docs/04-data-security/02-AUTHENTICATION-SECURITY.md` | **Reescrever seção de login**: PIN verificado server-side (Edge Function), sessão emitida via `supabase.auth.signInWithPassword()` ou token customizado. NUNCA `user_metadata` pra roles — usar `app_metadata` (só admin edita) | P0 |
| B2 | `docs/03-architecture/05-API-CONTRACTS.md` | Corrigir exemplo de login: não criar usuário a cada login. Edge Function valida PIN contra `profile_pins` e retorna sessão | P0 |
| B3 | `docs/03-architecture/04-BACKEND-ARCHITECTURE.md` | Edge Functions com `service_role` DEVEM validar: identity, factory, role antes de qualquer operação | P0 |
| B4 | `docs/04-data-security/01-DATABASE-SCHEMA.md` | Remover `operators.pin_hash` — usar `profile_pins` (tabela separada) | P0 |
| B5 | `docs/TEST-PLAN.md` | SEC-03: "system_user não pode fazer login" → "service_role não pode fazer login (NOLOGIN)" | P0 |

### FASE C — Modelo de dados industrial

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| C1 | `docs/04-data-security/01-DATABASE-SCHEMA.md` | **Marcar como HISTÓRICO** o modelo devices/production_records. Referenciar 12-FLUXO-ETAPAS.md como modelo oficial | P0 |
| C2 | `docs/02-experience/06-SOLDADOR-APP.md` | Adaptar `pieces` → `fabricable_pieces`, `manual_productions` → `piece_productions` | P0 |
| C3 | `docs/02-experience/07-CHEFE-DE-FABRICA-APP.md` | Mesmo que C2 | P0 |
| C4 | `docs/02-experience/11-FALTA-MATERIAL.md` | Adicionar FKs compostas em `stage_components` (factory_id, stage_id) e (factory_id, component_id) | P0 |
| C5 | `docs/02-experience/11-FALTA-MATERIAL.md` | Corrigir `restock_accept` policy: transição open→accepted com `accepted_by = auth.uid()` | P0 |
| C6 | `docs/02-experience/11-FALTA-MATERIAL.md` | Garantir UNIQUE(shortage_event_id) em `restock_requests` — um pedido por ocorrência | P1 |

### FASE D — Sincronização offline

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| D1 | `docs/05-OFFLINE-SYNC-STRATEGY.md` | **Definir política única**: após 5 falhas → manter na fila + alertar operador (NUNCA remover) | P0 |
| D2 | `docs/06-OFFLINE-FAILURE-SCENARIOS.md` | Alinhar com D1. Troca de telemóvel: fila deve persistir no servidor ou export/import | P0 |
| D3 | `docs/06-PWA-ARCHITECTURE.md` | Service Worker deve processar fila via Background Sync API ou Periodic Background Sync, não só enviar mensagem | P0 |

### FASE E — Regras industriais

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| E1 | `docs/02-experience/06-SOLDADOR-APP.md` | "Operário não pode criar peças" → "Qualquer operador/soldador pode criar peças" (cadastro colaborativo) | P0 |
| E2 | `docs/02-experience/07-CHEFE-DE-FABRICA-APP.md` | Mesmo que E1 | P0 |
| E3 | Docs com qualidade Boa/Ruim | Atualizar para: Boa, Retrabalho, Ruim, Em dúvida. Motivo obrigatório pra Retrabalho | P0 |
| E4 | `docs/02-experience/09-DETECCAO-ANOMALIA.md` | Remover tolerância fixa 15min. Referenciar FLUXO-ANOMALIA.md: `T_limite = T_máximo_válido × 3` | P0 |
| E5 | `docs/02-experience/10-REVISAO-TECNICA-V2.md` | Alinhar com FLUXO-ANOMALIA.md (mediana dos últimos 10, não média) | P1 |

### FASE F — FANUC e hardware

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| F1 | `docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md` | Remover FANUC da Fase 7 do MVP. Marcar como "Fase futura — requer validação de hardware real" | P0 |
| F2 | `docs/00-foundation/00-PROPOSTA-IMPLEMENTACAO.md` | Semana 10: FANUC → "Fase futura" | P0 |
| F3 | `docs/05-operations/05-FANUC-INTEGRATION.md` | Marcar como FUTURO, não requisito MVP | P1 |
| F4 | `docs/HARDWARE-INVENTORY.md` | Corrigir: robôs 1,2 vs subseções trocadas; 3 vs 4 robôs | P1 |

### FASE G — Testes e Swarm

| # | Arquivo | Correção | Prioridade |
|---|---|---|---|
| G1 | `docs/TEST-PLAN.md` | Adicionar testes faltantes: login PIN, matriz de permissões, sync offline, pedido colaborativo, notificações por turno, qualidade, anomalias, 3 apps, auditoria | P0 |
| G2 | `docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md` | Distinguir: Architect aprova PRs técnicos, Owner aprova merge em main + deploy + regras industriais | P0 |
| G3 | `docs/07-agent-swarm/MASTER-PROMPT.md` | Alinhar com AGENT-EXECUTION-PLAN.md (Fase 1 = banco, não monorepo) | P0 |
| G4 | `docs/07-agent-swarm/07-IMPLEMENTATION-PLAN.md` | Marcar como HISTÓRICO (substituído por AGENT-EXECUTION-PLAN.md) | P1 |

---

## Execução

```bash
# Ordem obrigatória: A → B → C → D → E → F → G
# Cada fase: commit separado
# Após G: executar migração 0001 localmente + testes pgTAP
# Só então: iniciar o Agent Swarm
```

---

## Critérios de "correção concluída"

| # | Critério |
|---|---|
| 1 | Zero referências a "duas aplicações" em docs ativos |
| 2 | Zero referências a `operators.pin_hash` |
| 3 | Zero referências a tolerância fixa de 15 minutos |
| 4 | Zero referências a devices/production_records como modelo ativo |
| 5 | FANUC removido do caminho crítico do MVP |
| 6 | INDEX.md com contagens reais e links válidos |
| 7 | TEST-PLAN.md com SEC-03 corrigido |

---

*Documento vivo. Correções via PR + aprovação do owner.*
