# 02-MONOREPO-STRUCTURE.md — Estrutura do Monorepo

> **Status:** CONFIRMADO
> **Última atualização:** 2026-12-22

---

## Princípios

1. **Um monorepo, três apps** — Operator, Soldador, Admin
2. **Packages compartilhados** — código reutilizável isolado
3. **TypeScript strict em tudo** — sem `any` implícito
4. **Cada app é independente** — pode buildar e deployar sozinha
5. **Integração via Supabase Realtime** — os 3 apps compartilham o mesmo banco

---

## Estrutura

```
mgm-producao/
├── apps/
│   ├── operator/                 # PWA mobile (operários)
│   │   ├── src/
│   │   │   ├── views/             # Telas (produção, mesas, histórico)
│   │   │   ├── components/        # Componentes específicos
│   │   │   ├── stores/            # Pinia stores
│   │   │   ├── composables/       # Lógica reutilizável
│   │   │   ├── db/                # IndexedDB (Dexie.js)
│   │   │   ├── sync/              # Sync engine offline
│   │   │   └── router/            # Vue Router
│   │   ├── public/
│   │   │   ├── manifest.json      # PWA manifest
│   │   │   └── sw.js              # Service Worker
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── soldador/                  # PWA mobile (soldador)
│   │   ├── src/
│   │   │   ├── views/             # Criar peça, criar utillaje, fila defeitos
│   │   │   ├── components/
│   │   │   ├── stores/
│   │   │   ├── composables/
│   │   │   └── router/
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── supervisor/                     # Desktop web (owner + chefe de fábrica)
│       ├── src/
│       │   ├── views/             # Dashboard, equipe, dispositivos, relatórios
│       │   ├── components/
│       │   ├── stores/
│       │   ├── composables/
│       │   ├── charts/            # Gráficos (ECharts/Chart.js)
│       │   └── router/
│       ├── index.html
│       ├── vite.config.ts
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── core/                      # Tipos, utils, constants
│   │   ├── src/
│   │   │   ├── types/             # Interfaces TypeScript
│   │   │   ├── constants/         # Enums, constantes
│   │   │   └── utils/             # Funções puras
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── database/                  # Client Supabase, tipos gerados
│   │   ├── src/
│   │   │   ├── client.ts          # Supabase client
│   │   │   ├── types.ts           # Tipos gerados do schema
│   │   │   └── queries/           # Queries reutilizáveis
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── auth/                      # Lógica de autenticação
│   │   ├── src/
│   │   │   ├── login.ts           # Matrícula + PIN
│   │   │   ├── webauthn.ts        # WebAuthn
│   │   │   ├── session.ts         # Gerenciamento de sessão
│   │   │   └── permissions.ts    # Roles e permissões
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── api/                       # Clients das Edge Functions
│   │   ├── src/
│   │   │   ├── production.ts
│   │   │   ├── defects.ts
│   │   │   ├── pieces.ts
│   │   │   └── users.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── shared/                    # Componentes UI mínimos
│   │   ├── src/
│   │   │   ├── components/        # Button, Input, Modal, Card
│   │   │   ├── layouts/           # Layouts base
│   │   │   └── composables/       # useAuth, useRealtime, etc
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── validation/                # Schemas Zod
│   │   ├── src/
│   │   │   ├── production.ts
│   │   │   ├── defects.ts
│   │   │   ├── pieces.ts
│   │   │   └── users.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── i18n/                      # Strings ES/PT/CA
│   │   ├── src/
│   │   │   ├── locales/
│   │   │   │   ├── es.json
│   │   │   │   ├── pt.json
│   │   │   │   └── ca.json
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── design-tokens/             # CSS variables
│       ├── src/
│       │   ├── tokens.css         # Cores, espaçamento, tipografia
│       │   ├── dark.css           # Tema escuro
│       │   └── light.css          # Tema claro
│       ├── package.json
│       └── tsconfig.json
│
├── supabase/
│   ├── migrations/                # SQL versionado
│   ├── functions/               # Edge Functions (Deno)
│   ├── seed.sql
│   └── tests/
│
├── docs/                        # DOCUMENTAÇÃO COMPLETA
│
├── package.json                 # Root package.json
├── pnpm-workspace.yaml          # Workspace config
├── turbo.json                   # Turborepo config
├── tsconfig.base.json           # TypeScript base config
└── .github/
    └── workflows/
        ├── test.yml
        └── build.yml
```

---

## Dependências entre packages

```
apps/* ──► packages/shared
       ──► packages/auth
       ──► packages/database
       ──► packages/api
       ──► packages/validation
       ──► packages/i18n
       ──► packages/design-tokens

packages/api ──► packages/database
             ──► packages/validation

packages/auth ──► packages/database
              ──► packages/core
```

---

## Scripts (root package.json)

```json
{
  "scripts": {
    "dev:operator": "turbo run dev --filter=operator",
    "dev:soldador": "turbo run dev --filter=soldador",
    "dev:supervisor": "turbo run dev --filter=admin",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check"
  }
}
```

---

## Deploy

| App | Plataforma | URL |
|---|---|---|
| Operator | Vercel | operator.tasukete.app |
| Soldador | Vercel | soldador.tasukete.app |
| Admin | Vercel | supervisor.tasukete.app |

---

*Documento vivo. Mudanças via PR + aprovação do owner.*
