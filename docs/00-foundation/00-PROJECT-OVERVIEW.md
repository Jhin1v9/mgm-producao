# 00-PROJECT-OVERVIEW.md — Visão Geral do Projeto

> **Status:** ✅ APROVADO
> **Última atualização:** 2026-12-22
> **Dono do documento:** Coordenador (Agent Swarm)

---

## 1. O que é o Tasukete Robots

Sistema de gestão de produção para células de solda robotizada FANUC. **TRÊS aplicações separadas** (NÃO responsivo — três apps nativos, integrados via Supabase Realtime):

| App | Plataforma | Público | Stack |
|---|---|---|---|
| **Operator** | Mobile PWA | Operários de chão de fábrica (~10-20) | Vue 3 + TS + Pinia + Supabase + IndexedDB (offline-first) |
| **Soldador** | Mobile PWA | Soldador manual (1-2) | Vue 3 + TS + Pinia + Supabase |
| **Supervisor** | Desktop Web | Owner + Chefe de Fábrica | Vue 3 + TS + Pinia + Supabase (dashboards densos) |

## 2. Problema que resolve

A MGM Produção opera células FANUC sem rastreabilidade: não sabem qual operário produziu o quê, em qual dispositivo, a que hora. Registro manual em papel causa atraso, erro e fraude. O dono não tem visão em tempo real de OEE, paradas nem produção por turno.

## 3. Solução em uma frase

Cada operário loga com matrícula + PIN no celular, registra produção por escaneamento/QR do dispositivo, o soldador cria peças/utillajes e analisa defeitos, o chefe de fábrica comanda a operação com prioridades e metas, e o owner administra a plataforma — tudo em tempo real via Supabase Realtime, com OEE calculado automaticamente.

## 4. Decisões macro já tomadas (ADR)

| ADR | Decisão | Status |
|---|---|---|
| ADR-001 | Monorepo (Turborepo + pnpm) | ✅ Confirmado |
| ADR-002 | Vue 3 + TypeScript nas três apps | ✅ Confirmado |
| ADR-003 | Supabase (PostgreSQL + Auth + Storage + Realtime + Edge Functions) | ✅ Confirmado |
| ADR-004 | PWA offline-first com IndexedDB (Dexie.js) | ✅ Confirmado |
| ADR-005 | **NÃO responsivo** — Operator mobile-first, Soldador mobile-first, Supervisor desktop-first como apps separadas | ✅ Confirmado |
| ADR-006 | Multi-factory ready (factory_id em todas as tabelas) | ✅ Confirmado |
| ADR-007 | Idiomas: ES (padrão), PT, CA | ✅ Confirmado |
| ADR-008 | **3 apps separadas** (Operator, Soldador, Supervisor) integradas via Supabase Realtime | ✅ Confirmado |

## 5. Decisões do owner (TODAS APROVADAS 2026-12-22)

Ver `DECISIONS-PENDING.md` para detalhes completos.

| # | Decisão | Veredito |
|---|---|---|
| 1 | Monorepo | **A** — pnpm + Turborepo |
| 2 | Mobile | **A** — Vue 3 + TS + Vite, PWA |
| 3 | Idioma desktop | **A** — Espanhol (ES) |
| 4 | PWA | **A** — Desde v1, offline-first |

## 6. Stakeholders

- **Owner:** Abner (Nexo Digital) — administra o app (configuração, usuários, billing)
- **Chefe de Fábrica:** Patrão/sócio técnico — comanda a fábrica (produção, qualidade, prioridades)
- **Soldador:** Solda manual, cria peças/utillajes, analisa defeitos
- **Operários:** ~10-20 usuários Operator (matrícula + PIN)

## 7. Métricas de sucesso

- Registro de produção em < 30 segundos por operário
- OEE visível em tempo real (atualização < 5s)
- Zero perda de dados com offline (sync automático ao reconectar)
- Login < 3 segundos (matrícula + PIN + WebAuthn opcional)

## 8. Fora de escopo (v1)

- Integração direta com PLC/FANUC (fase 2 — ver 05-operations/04-INDUSTRIAL-INTEGRATIONS.md)
- Controle de qualidade avançado (SPC, CEP)
- Manutenção preditiva
- Payroll/HR

## 9. Referências cruzadas

- PRD completo: `01-product/01-PRODUCT-REQUIREMENTS.md`
- Arquitetura: `03-architecture/01-TECHNICAL-ARCHITECTURE.md`
- Schema: `04-data-security/01-DATABASE-SCHEMA.md`
- Plano de implementação: `07-agent-swarm/07-IMPLEMENTATION-PLAN.md`
- App Soldador: `02-experience/06-SOLDADOR-APP.md`
- App Chefe de Fábrica: `02-experience/07-CHEFE-DE-FABRICA-APP.md`
- Decisões alinhadas: `DECISIONS-ALIGNED.md`
