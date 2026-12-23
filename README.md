# Tasukete Robots — Sistema de Gestão de Produção

Sistema de gestão de produção para células de solda robotizada FANUC. Três aplicações separadas (não responsivo): PWA mobile para operários, PWA mobile para soldadores e web desktop para OWNER + Chefe de Fábrica.

## Documentação

Toda a documentação está em [`docs/`](docs/). Comece por:
- [`docs/INDEX.md`](docs/INDEX.md) — Índice completo
- [`docs/00-foundation/00-PROJECT-OVERVIEW.md`](docs/00-foundation/00-PROJECT-OVERVIEW.md) — Visão geral
- [`docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md`](docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md) — Plano de execução do Swarm

## Estrutura

```
mgm-producao/
├── apps/
│   ├── operator/       # PWA mobile (Vue 3 + Supabase + IndexedDB)
│   ├── soldador/       # PWA mobile (Vue 3 + Supabase)
│   └── supervisor/     # Web desktop (Vue 3 + Supabase + Realtime)
├── packages/           # Código compartilhado (tipos, auth, validação...)
├── supabase/           # Migrations, Edge Functions, seeds
└── docs/               # Documentação completa
```

## Quick start

```bash
# 1. Instalar dependências
pnpm install

# 2. Configurar Supabase local
supabase start

# 3. Rodar migrations + seed
supabase db reset

# 4. Desenvolver
pnpm dev

# 5. Build
pnpm build
```

## Deploy

- **Operator:** Vercel (auto-deploy na main)
- **Soldador:** Vercel (auto-deploy na main)
- **Supervisor:** Vercel (auto-deploy na main)
- **Backend:** Supabase (`supabase db push` + `supabase functions deploy`)

## Stack

Vue 3 · TypeScript · Vite · Pinia · Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions) · Dexie.js (IndexedDB) · Turborepo · pnpm

## Status

🚧 Em desenvolvimento — Fase 0 (Fundação)

## Licença

Propriedade de MGM Produção / Nexo Digital
