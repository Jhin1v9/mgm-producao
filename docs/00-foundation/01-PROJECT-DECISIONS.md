# 01-PROJECT-DECISIONS.md — Architecture Decision Records

> **Status:** APPROVED (ADR-001 a 007) / PENDING (ADR-008+)
> **Última atualização:** 2026-12-23

---

## Formato

Cada ADR segue: Contexto → Decisão → Consequências → Alternativas rejeitadas.

---

## ADR-001: Monorepo com Turborepo + pnpm

**Status:** ✅ Aprovado 2026-12-07

**Contexto:** Duas apps (Operator + Admin) compartilham tipos, validação (Zod), client Supabase e design tokens. Código duplicado entre repos separados geraria drift.

**Decisão:** Monorepo `mgm-producao/` com Turborepo (cache de build) e pnpm (workspaces).

**Estrutura:**
```
mgm-producao/
├── apps/operator/       # PWA mobile-first
├── apps/admin/          # Desktop web
├── packages/
│   ├── core/            # Tipos, utils, constants
│   ├── database/        # Client Supabase, tipos gerados
│   ├── auth/            # Lógica de auth (matrícula+PIN, WebAuthn)
│   ├── api/             # Edge functions clients
│   ├── shared/          # UI components compartilhados (mínimo)
│   ├── validation/      # Schemas Zod
│   ├── i18n/            # Strings ES/PT/CA
│   └── design-tokens/   # CSS variables, cores, tipografia
├── supabase/
│   ├── migrations/
│   ├── functions/
│   ├── seed/
│   └── tests/
└── docs/                # ESTA DOCUMENTAÇÃO
```

**Consequências:** Build único `pnpm build`, testes compartilhados, versionamento lockstep. Curva inicial de configuração do Turborepo.

**Alternativas rejeitadas:** Repos separados (drift de tipos), Nx (mais pesado que Turborepo para 2 apps).

---

## ADR-002: Vue 3 + TypeScript (strict) nas duas apps

**Status:** ✅ Aprovado

**Contexto:** Equipe pequena (1 dev + agent swarm), necessidade de produtividade e tipagem forte para segurança de dados industriais.

**Decisão:** Vue 3 (Composition API + `<script setup lang="ts">`), TypeScript strict mode, Vite como bundler.

**Consequências:** DX excelente, tipos compartilhados via `packages/core`, ecossistema maduro (Pinia, Vue Router, Vuetify opcional).

**Alternativas rejeitadas:** React (mais verboso para o escopo), Svelte (ecossistema menor para componentes industriais complexos).

---

## ADR-003: Supabase como Backend (BaaS)

**Status:** ✅ Aprovado

**Contexto:** Custo zero (tier gratuito suficiente para MVP), necessidade de Realtime, Auth, Storage de fotos e PostgreSQL gerenciado.

**Decisão:** Supabase completo: PostgreSQL 15, Auth (email + custom matrícula/PIN via Edge Function), Storage (fotos de produção), Realtime (postgres_changes), Edge Functions (Deno).

**Consequências:** Zero servidor próprio, RLS nativo para multi-factory, migrations versionadas em `supabase/migrations/`.

**Alternativas rejeitadas:** Firebase (NoSQL — não ideal para dados relacionais industriais), API própria Node (custo de manutenção, servidor 24/7).

---

## ADR-004: PWA Offline-First com IndexedDB

**Status:** ✅ Aprovado

**Contexto:** Fábrica com WiFi instável. Operário não pode parar produção por queda de rede.

**Decisão:** Operator é PWA com service worker (Network First para assets, Background Sync para mutations). IndexedDB via Dexie.js com tabela `sync_queue` (sync_id UUID para idempotência). Retry com exponential backoff.

**Consequências:** App funciona 100% offline, sync automático ao reconectar. Conflitos resolvidos por timestamp (last-write-wins) + flag manual_review para casos críticos.

**Alternativas rejeitadas:** LocalStorage (síncrono, limite 5MB), SQLite via WASM (complexidade desnecessária).

---

## ADR-005: TRÊS APPS SEPARADAS (NÃO responsivo)

**Status:** ✅ Aprovado — **DECRETO DO OWNER** (atualizado 2026-12-22)

**Contexto:** "No mobile vai ser de um jeito e no PC não quero responsivo, quero que vire outro app totalmente designado pra PC. Cada dispositivo com suas versões sem ser adaptado mas sim feito pra."

**Decisão:** `apps/operator` (mobile-first, touch targets grandes, fluxo linear de produção), `apps/soldador` (mobile-first, solda manual, utillajes, biblioteca) e `apps/supervisor` (desktop-first, dashboards densos, tabelas complexas, gráficos). ZERO CSS responsivo entre elas — cada uma tem seu design system próprio.

**Consequências:** Três builds, três deploys (Vercel: `operator.tasukete.app` + `soldador.tasukete.app` + `supervisor.tasukete.app`), manutenção triplicada de componentes UI (mitigado por `packages/shared` mínimo).

**Alternativas rejeitadas:** App único responsivo (experiência medíocre nos dois), adaptive design (ainda compartilha código demais).

---

## ADR-006: Multi-Factory Ready (factory_id em tudo)

**Status:** ✅ Aprovado

**Contexto:** MGM pode expandir para múltiplas fábricas. Migrar depois é caro.

**Decisão:** Toda tabela tem `factory_id UUID NOT NULL REFERENCES factories(id)`. RLS policies filtram por `factory_id` do usuário autenticado. Usuário pode pertencer a múltiplas factories (tabela `user_factories`).

**Consequências:** Queries sempre filtram por factory. Índices compostos `(factory_id, ...)`. MVP roda com 1 factory, mas schema já pronto.

---

## ADR-007: Internacionalização ES/PT/CA

**Status:** ✅ Aprovado

**Contexto:** App usado na Espanha (fábrica), owner brasileiro, operários podem falar catalão.

**Decisão:** i18n com `vue-i18n`, locale padrão **ES**, seletor PT/CA no login. Todas as strings em `packages/i18n/locales/{es,pt,ca}.json`. Datas/horários formato 24h local (Europe/Madrid).

---

## ADR-008: WebAuthn como segundo fator (FASE 2)

**Status:** ✅ Aprovado — implementação FASE 2 (não bloqueia MVP)

**Contexto:** PIN de 4 dígitos é fraco. WebAuthn (biometria do celular) adiciona segurança sem fricção.

**Decisão:** PIN obrigatório no MVP. WebAuthn opcional na Fase 2 (prompt "Ativar biometria?" após primeiro login). Chaves passkey armazenadas no dispositivo do operário.

**Motivo da fase 2:** Nem todo celular de operário suporta WebAuthn/plataforma autenticador. MVP não depende disso.

---

*Próximo documento: `02-GLOSSARY.md`*
