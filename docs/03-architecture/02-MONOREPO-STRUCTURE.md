# 02-MONOREPO-STRUCTURE.md — Estrutura do Monorepo

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Árvore completa — 3 apps: operator, soldador, supervisor

```
mgm-producao/
├── apps/
│   ├── operator/                 # PWA mobile
│   │   ├── public/
│   │   │   ├── manifest.json     # PWA manifest
│   │   │   ├── sw.js             # Service worker (custom, não Workbox)
│   │   │   └── icons/            # 192, 512, maskable
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── App.vue
│   │   │   ├── router/
│   │   │   ├── stores/           # Pinia (auth, production, sync)
│   │   │   ├── views/
│   │   │   │   ├── LoginView.vue
│   │   │   │   ├── HomeView.vue
│   │   │   │   ├── ScannerView.vue
│   │   │   │   ├── ProductionView.vue
│   │   │   │   ├── HistoryView.vue
│   │   │   │   └── SettingsView.vue
│   │   │   ├── components/
│   │   │   ├── composables/      # useOffline, useSync, useAuth
│   │   │   ├── db/               # Dexie schema + sync engine
│   │   │   └── i18n/             # re-export de packages/i18n
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── soldador/                  # PWA mobile
│   │   ├── src/
│   │   │   ├── views/
│   │   │   │   ├── LoginView.vue
│   │   │   │   ├── CriarPecaView.vue
│   │   │   │   ├── CriarUtillajeView.vue
│   │   │   │   ├── FilaDefeitosView.vue
│   │   │   │   ├── AnalisarDefeitoView.vue
│   │   │   │   ├── RepararView.vue
│   │   │   │   └── HistoricoView.vue
│   │   │   ├── components/
│   │   │   ├── stores/
│   │   │   └── package.json
│   │
│   └── supervisor/                  # Desktop web (Owner + Chefe de Fábrica)
│       ├── src/
│       │   ├── views/
│       │   │   ├── DashboardView.vue
│       │   │   ├── ProductionView.vue
│       │   │   ├── DowntimeView.vue
│       │   │   ├── OperatorsView.vue
│       │   │   ├── DevicesView.vue
│       │   │   ├── ShiftsView.vue
│       │   │   ├── ReportsView.vue
│       │   │   └── SettingsView.vue
│       │   ├── components/
│       │   │   ├── DataTable.vue
│       │   │   ├── OEEChart.vue
│       │   │   ├── RealtimeIndicator.vue
│       │   │   └── PhotoGallery.vue
│       │   └── stores/
│       └── package.json
│
├── packages/
│   ├── core/                     # Tipos, utils, constants
│   │   ├── src/
│   │   │   ├── types/            # ProductionRecord, Operator, Device...
│   │   │   ├── constants/        # MAX_PIN_ATTEMPTS, OEE_TOLERANCE...
│   │   │   └── utils/            # dateFormat, calcDuration...
│   │   └── package.json          # name: @mgm/core
│   │
│   ├── database/
│   │   ├── src/
│   │   │   ├── client.ts         # createClient (supabase-js)
│   │   │   ├── types.ts          # Database (generated)
│   │   │   └── queries/          # query builders
│   │   └── package.json          # name: @mgm/database
│   │
│   ├── auth/
│   │   ├── src/
│   │   │   ├── login.ts          # matrícula+PIN flow
│   │   │   ├── session.ts        # token refresh
│   │   │   └── webauthn.ts       # passkey helpers
│   │   └── package.json          # name: @mgm/auth
│   │
│   ├── api/
│   │   ├── src/
│   │   │   ├── edge/             # clients das Edge Functions
│   │   │   └── realtime.ts       # supabase channel helpers
│   │   └── package.json          # name: @mgm/api
│   │
│   ├── validation/
│   │   ├── src/
│   │   │   ├── production.ts     # Zod schemas
│   │   │   ├── auth.ts
│   │   │   └── device.ts
│   │   └── package.json          # name: @mgm/validation
│   │
│   ├── i18n/
│   │   ├── locales/              # es.json, pt.json, ca.json
│   │   ├── src/index.ts
│   │   └── package.json          # name: @mgm/i18n
│   │
│   ├── design-tokens/
│   │   ├── tokens.css
│   │   ├── tokens.json           # pra tooling
│   │   └── package.json          # name: @mgm/design-tokens
│   │
│   └── shared/                   # Componentes mínimos compartilhados
│       ├── src/
│       │   ├── BaseButton.vue
│       │   ├── BaseInput.vue
│       │   └── BaseModal.vue
│       └── package.json          # name: @mgm/shared
│
├── supabase/
│   ├── migrations/               # 001_init.sql, 002_rls.sql...
│   ├── functions/
│   │   ├── login-operator/
│   │   ├── register-production/
│   │   ├── sync-batch/
│   │   ├── calculate-oee/
│   │   └── _shared/              # código compartilhado entre functions
│   ├── seed.sql
│   └── tests/                    # pgTAP tests
│
├── docs/                         # ESTA DOCUMENTAÇÃO
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
└── .env.example
```

## pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

## turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      "dependsOn": ["build"]
    },
    "lint": {},
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

## Scripts raiz (package.json)

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "db:generate": "supabase gen types typescript --local > packages/database/src/types.ts",
    "db:migrate": "supabase migration up",
    "db:reset": "supabase db reset"
  }
}
```

*Próximo documento: `03-FRONTEND-ARCHITECTURE.md`*
