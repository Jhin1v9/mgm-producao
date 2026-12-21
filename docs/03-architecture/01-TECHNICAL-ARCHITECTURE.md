# 01-TECHNICAL-ARCHITECTURE.md — Arquitetura Técnica

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Visão macro

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────────────┐      ┌──────────────────────┐        │
│  │   apps/operator      │      │    apps/admin        │        │
│  │   Vue 3 + PWA        │      │    Vue 3 + Web       │        │
│  │   (mobile)           │      │    (desktop)         │        │
│  └──────────┬───────────┘      └──────────┬───────────┘        │
│             │                             │                    │
│             └──────────────┬──────────────┘                    │
│                            │                                  │
│                    ┌───────┴────────┐                          │
│                    │  packages/*    │                          │
│                    │  shared code   │                          │
│                    └───────┬────────┘                          │
└────────────────────────────┼────────────────────────────────────┘
                             │
                    ┌────────┴────────┐
                    │   SUPABASE     │
                    │  ┌──────────┐  │
                    │  │ Postgres │  │  ← dados + RLS
                    │  ├──────────┤  │
                    │  │  Auth    │  │  ← JWT + claims
                    │  ├──────────┤  │
                    │  │ Realtime │  │  ← websockets
                    │  ├──────────┤  │
                    │  │ Storage  │  │  ← fotos (privado)
                    │  ├──────────┤  │
                    │  │ Edge Fns │  │  ← Deno serverless
                    │  └──────────┘  │
                    └────────────────┘
```

## Stack completa

| Camada | Tecnologia | Versão |
|---|---|---|
| Frontend | Vue 3 + TypeScript | 3.4+ |
| Build | Vite | 5+ |
| State | Pinia | 2+ |
| Router | Vue Router | 4+ |
| Backend | Supabase | - |
| DB | PostgreSQL 15 | - |
| Offline DB | Dexie.js (IndexedDB) | 3+ |
| Validação | Zod | 3+ |
| Testes unit | Vitest | 1+ |
| Testes E2E | Playwright | 1.4+ |
| Monorepo | Turborepo + pnpm | 1.11+ / 8+ |
| i18n | vue-i18n | 9+ |
| QR scan | html5-qrcode | 2+ |
| Deploy | Vercel | - |

## Decisões arquiteturais chave

### 1. Offline-first no Operator

O Operator **nunca** depende de rede para funcionar. Toda escrita vai para:
1. IndexedDB (imediato, síncrono com UI)
2. sync_queue (fila de operações pendentes)
3. Supabase (assíncrono, quando online)

### 2. Realtime no Admin

O Admin subscreve a `postgres_changes` no Supabase. Toda escrita no banco dispara evento que atualiza a UI em <5s.

### 3. Edge Functions como BFF

Toda lógica sensível (validação de PIN, cálculo de OEE, sync batch) roda em Edge Functions Deno — nunca no client.

### 4. Monorepo com boundaries

```
packages/core       → tipos puros, utils, constants (zero deps)
packages/database   → client Supabase, tipos gerados (dep: supabase-js)
packages/auth       → lógica auth (dep: database)
packages/api        → clients das Edge Functions (dep: database)
packages/shared     → componentes UI mínimos compartilhados
packages/validation → schemas Zod (dep: zod)
packages/i18n       → strings + setup vue-i18n
packages/design-tokens → CSS variables exportadas
```

Regra: dependências só apontam para baixo (core ← database ← auth/api).

*Próximo documento: `02-MONOREPO-STRUCTURE.md`*
