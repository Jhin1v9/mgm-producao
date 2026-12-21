# 00-PROJECT-OVERVIEW.md — Visão Geral do Projeto

> **Status:** DRAFT
> **Última atualização:** 2026-12-21
> **Dono do documento:** Coordenador (Agent Swarm)

---

## 1. O que é o Tasukete Robots

Sistema de gestão de produção para células de solda robotizada FANUC. Duas aplicações separadas (NÃO responsivo — dois apps nativos):

| App | Plataforma | Público | Stack |
|---|---|---|---|
| **Operator** | Mobile PWA | Operários de chão de fábrica | Vue 3 + TS + Pinia + Supabase + IndexedDB (offline-first) |
| **Admin** | Desktop Web | Dono/gerentes | Vue 3 + TS + Pinia + Supabase (dashboards densos) |

## 2. Problema que resolve

A MGM Produção opera células FANUC sem rastreabilidade: não sabem qual operário produziu o quê, em qual dispositivo, a que hora. Registro manual em papel causa atraso, erro e fraude. O dono não tem visão em tempo real de OEE, paradas nem produção por turno.

## 3. Solução em uma frase

Cada operário loga com matrícula + PIN no celular, registra produção por escaneamento/QR do dispositivo, e o dono vê tudo em dashboards desktop em tempo real (Supabase Realtime), com OEE calculado automaticamente.

## 4. Decisões macro já tomadas (ADR)

| ADR | Decisão | Status |
|---|---|---|
| ADR-001 | Monorepo (Turborepo + pnpm) | ✅ Confirmado |
| ADR-002 | Vue 3 + TypeScript nas duas apps | ✅ Confirmado |
| ADR-003 | Supabase (PostgreSQL + Auth + Storage + Realtime + Edge Functions) | ✅ Confirmado |
| ADR-004 | PWA offline-first com IndexedDB (Dexie.js) | ✅ Confirmado |
| ADR-005 | **NÃO responsivo** — Operator mobile-first e Admin desktop-first como apps separadas | ✅ Confirmado |
| ADR-006 | Multi-factory ready (factory_id em todas as tabelas) | ✅ Confirmado |
| ADR-007 | Idiomas: ES (padrão), PT, CA | ✅ Confirmado |

## 5. Decisões pendentes (owner)

1. Monorepo: confirmar estrutura `apps/operator` + `apps/admin` + `packages/*`
2. Mobile: Vue 3 confirmado ou outra stack?
3. Desktop: idioma padrão ES ou PT?
4. PWA: agora ou fase 2?

## 6. Stakeholders

- **Owner:** Abner (Nexo Digital) — decisões finais
- **Cliente final:** MGM Produção (dono da fábrica, usuário Admin)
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
