# 04-ROADMAP.md — Roadmap do Produto

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Fase 0 — Fundação (Semana 1-2)

| Entrega | Descrição | Critério de pronto |
|---|---|---|
| Setup monorepo | Turborepo + pnpm + Vite + TS strict | `pnpm build` passa |
| Supabase projeto | Projeto criado, migrations iniciais | `supabase db reset` funciona |
| Design tokens | CSS variables em packages/design-tokens | Importável nas duas apps |
| CI/CD | GitHub Actions (test + deploy) | Push na main deploya |
| Docs completas | ESTA documentação | Owner aprovou |

## Fase 1 — MVP Core (Semana 3-6)

| Entrega | Descrição | Critério de pronto |
|---|---|---|
| Auth Operator | Login matrícula+PIN, Edge Function | E2E-1 passa |
| Auth Admin | Email+senha, 2FA opcional | Owner loga |
| Registro produção | Scan QR → foto → quantidade → sync | E2E-2 passa |
| Dashboard básico | Produção hoje, OEE simples | Atualiza < 5s |
| Offline sync | IndexedDB + fila + idempotência | 50 registros offline syncam |
| Gestão operários | CRUD básico no Admin | Criar operário funciona |

## Fase 2 — Industrial (Semana 7-10)

| Entrega | Descrição | Critério de pronto |
|---|---|---|
| Paradas | Registro, motivos, alertas | Parada > 30min alerta |
| Relatórios | Filtros, export CSV | Export abre no Excel |
| OEE completo | Disponibilidade × Performance × Qualidade | AC-OEE-1 passa |
| Multi-factory | Schema + RLS + seletor | Factory A não vê B |
| WebAuthn | Biometria opcional no Operator | Login com digital funciona |
| Notificações push | Sync confirmado, alertas | Push chega no celular |

## Fase 3 — Integração FANUC (Semana 11-14)

| Entrega | Descrição | Critério de pronto |
|---|---|---|
| Gateway hardware | Raspberry Pi + MQTT na fábrica | Ciclo publica no broker |
| Contador automático | Ciclos FANUC → production_records | Produção aparece sem manual |
| Parada automática | Alarme FANUC → downtime | Alarme gera parada < 10s |
| OEE 100% automático | Sem input manual | OEE calcula sozinho |

## Fase 4 — Polimento (Semana 15+)

| Entrega | Descrição |
|---|---|
| Tema escuro Admin | Toggle claro/escuro |
| Relatórios avançados | Comparativos, tendências |
| App mobile nativo | Capacitor wrapper (opcional) |
| API pública | Webhooks para ERP |

## Métricas de sucesso por fase

| Fase | Métrica | Alvo |
|---|---|---|
| Fase 1 | % produção registrada no app | > 90% |
| Fase 1 | Tempo médio de registro | < 30s |
| Fase 2 | Uso do dashboard pelo owner | Diário |
| Fase 2 | Redução de paradas não justificadas | -50% |
| Fase 3 | % produção automática | > 70% |
| Fase 3 | Precisão do OEE vs real | ±5% |

## Riscos e mitigações

| Risco | Probabilidade | Mitigação |
|---|---|---|
| WiFi da fábrica muito instável | Alta | Offline-first robusto (já planejado) |
| Operários resistem ao app | Média | UX simples, treinamento, matrícula fácil |
| FANUC sem módulo de rede | Média | Alternativa botão USB (v1.5) |
| Supabase free tier insuficiente | Baixa | Upgrade pro plano $25/mês |
| Celulares antigos dos operários | Média | PWA funciona em Android 8+ |

*Próximo documento: `07-agent-swarm/01-AGENT-SWARM-ARCHITECTURE.md`*
