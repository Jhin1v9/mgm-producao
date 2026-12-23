# PROPOSTA — Estrutura Técnica Definitiva TASUKETE ROBOTS

> **Status:** PROPOSTA — aguardando aprovação do owner
> **Data:** 2026-12-23
> **Base:** Documentação aprovada (12-FLUXO-ETAPAS, 11-FALTA-MATERIAL, TEST-PLAN, arquitetura v1)

---

## 1. Diagnóstico do estado atual

| O que tem | Problema |
|---|---|
| `tasukete-vue/` — app Vue 3 com Vite, Pinia, Supabase | Monolito único, não é monorepo, sem TypeScript |
| `server/` — Node.js básico | Não usa Supabase Edge Functions |
| `database/schema.sql` — schema antigo | Não reflete as 37+ decisões do 12-FLUXO-ETAPAS |
| ~150 arquivos soltos na raiz (patch-*.js, check-*.js, etc.) | Bagunça de desenvolvimento, precisa limpar |
| `docs/` — documentação completa | ✅ Aprovada, é a fonte de verdade |
| Sem `supabase/migrations/` | Banco não versionado |
| Sem testes automatizados | TEST-PLAN.md criado mas não implementado |

---

## 2. Decisões já tomadas (NÃO mudar)

| Decisão | Status | Origem |
|---|---|---|
| Vue 3.4+ com TypeScript | ✅ | Arquitetura v1 |
| Vite 5+ | ✅ | Arquitetura v1 |
| Pinia 2+ | ✅ | Arquitetura v1 |
| Supabase (Postgres + Auth + Realtime + Storage + Edge) | ✅ | Arquitetura v1 |
| Monorepo Turborepo + pnpm | ✅ | Arquitetura v1 |
| 3 apps: Operator, Soldador, Supervisor | ✅ | DECISIONS-ALIGNED |
| Offline-first no Operator (Dexie.js) | ✅ | Arquitetura v1 |
| RLS em todas as tabelas | ✅ | 12-FLUXO-ETAPAS |
| 37+ decisões do Fluxo de Etapas | ✅ | Aprovado |
| 10 decisões do Falta de Material | ✅ | Aprovado |

---

## 3. Estrutura proposta

```
mgm-producao/
│
├── apps/                           # 3 apps Vue (PWA/PWA/Desktop)
│   ├── operator/                   # PWA mobile (offline-first)
│   ├── soldador/                   # PWA mobile
│   └── supervisor/                 # Desktop web (OWNER + Chefe)
│
├── packages/                       # Código compartilhado
│   ├── core/                       # Tipos, constants, utils (zero deps)
│   ├── database/                   # Client Supabase, tipos gerados
│   ├── auth/                       # Login matrícula+PIN, sessão
│   ├── api/                        # Clients Edge Functions
│   ├── validation/                 # Schemas Zod
│   ├── i18n/                       # es.json, pt.json, ca.json
│   ├── design-tokens/              # CSS variables
│   └── shared/                     # Componentes Vue mínimos
│
├── supabase/                       # Banco (FASE ATUAL)
│   ├── migrations/
│   │   ├── 0001_roles.sql           # system_user + factories + profiles
│   │   ├── 0002_pieces.sql          # fabricable_pieces + composição
│   │   ├── 0003_production.sql      # piece_productions + counters + triggers
│   │   ├── 0004_usage.sql           # product_component_usage
│   │   ├── 0005_material.sql        # products, stages, components, shortages
│   │   ├── 0006_maintenance.sql      # maintenance_requests
│   │   ├── 0007_anomaly.sql          # anomaly detection (baselines, alerts)
│   │   ├── 0008_rls.sql              # Todas as políticas RLS
│   │   └── 0009_views.sql            # Views (daily/weekly/monthly)
│   ├── functions/                  # Edge Functions (fase posterior)
│   ├── seed.sql                    # Dados de teste
│   └── tests/                      # pgTAP (40 testes do TEST-PLAN)
│
├── docs/                           # ✅ Documentação aprovada (manter)
├── tools/                          # Scripts de migração/limpeza
└── [raiz limpa]                    # Apenas configs essenciais
```

---

## 4. Stack confirmada

| Camada | Tecnologia | Versão | Nota |
|---|---|---|---|
| Frontend | Vue + TypeScript | 3.4+ | Strict mode |
| Build | Vite | 6+ | Já usado no tasukete-vue |
| State | Pinia | 2+ | |
| Backend | Supabase | latest | Postgres 15+ |
| Offline DB | Dexie.js | 3+ | Só Operator |
| Validação | Zod | 3+ | |
| Testes DB | pgTAP | 1.2+ | 40 testes do TEST-PLAN |
| Testes unit | Vitest | 1+ | |
| Testes E2E | Playwright | 1.4+ | |
| Monorepo | Turborepo + pnpm | latest | |
| i18n | vue-i18n | 9+ | es/pt/ca |
| QR scan | html5-qrcode | 2+ | |
| Deploy | Vercel | - | |

---

## 5. Ordem de implementação (Fase atual: BANCO)

```
Semana 1-2:  Migrações SQL (0001-0009) + pgTAP (40 testes)
Semana 3:    Edge Functions básicas (login, registro produção)
Semana 4:    packages/core + packages/database + packages/auth
Semana 5-6:  apps/operator (PWA offline-first)
Semana 7:    apps/soldador
Semana 8:    apps/supervisor (dashboard realtime)
Semana 9:    Sync offline + testes E2E
Semana 10:   FANUC integration + deploy staging
```

---

## 6. Cleanup necessário

Arquivos pra mover pra `tools/` ou deletar:
- ~150 `patch-*.js`, `check-*.js`, `fix-*.js`, `ver-*.js` na raiz
- `console.txt`, `print*.json`, `screen.png`, `enter*.txt/ps1`
- `cdp-*.py/txt`, `check-auth.js`, `create-db.js`, `criar-banco.bat`
- `tasukete-vue/` → vai virar `apps/operator/` (com migração de código útil)
- `server/` → substituído por Supabase Edge Functions
- `client/` → substituído por `apps/`
- `database/schema.sql` → substituído por `supabase/migrations/`

---

## 7. Primeiro passo concreto

Criar `supabase/migrations/0001_roles.sql` com:

```sql
-- 0001_roles.sql
-- Roles, factories, profiles, system_user

-- Role do sistema (NOLOGIN, protegida)
CREATE ROLE system_user WITH NOLOGIN NOINHERIT;

-- Tabela de fábricas (multi-tenant)
CREATE TABLE factories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Perfis (extende auth.users do Supabase)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  factory_id UUID NOT NULL REFERENCES factories(id),
  role VARCHAR(20) NOT NULL CHECK (role IN (
    'OWNER', 'CHEFE_FABRICA', 'SUPERVISOR',
    'SOLDADOR', 'OPERARIO', 'MANTIMENTO'
  )),
  matricula VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  pin_hash VARCHAR(255),              -- pra login matrícula+PIN
  photo_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE factories ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "factories_select" ON factories
  FOR SELECT USING (true);  -- todas as fábricas visíveis (login precisa)

CREATE POLICY "profiles_select" ON profiles
  FOR SELECT USING (
    factory_id = (SELECT factory_id FROM profiles WHERE id = auth.uid())
  );
```

---

## 8. Critérios de aceite dessa proposta

| # | Critério | Como validar |
|---|---|---|
| 1 | Migração 0001 roda sem erro | `supabase db reset` local |
| 2 | pgTAP teste SEC-01 passa | Operador A não vê peça de fábrica B |
| 3 | system_user criada com NOLOGIN | `\du` no psql |
| 4 | RLS ativa em todas as tabelas | `\d+ profiles` mostra policies |
| 5 | Repo limpo (raiz sem patch-*.js) | `ls *.js \| wc -l` = 0 |

---

**Aguardando aprovação do owner pra começar a implementação.**
