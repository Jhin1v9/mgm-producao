# 01-DEPLOYMENT-DEVOPS.md — Deploy e DevOps

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Infraestrutura

| Componente | Plataforma | Plano |
|---|---|---|
| Operator PWA | Vercel | Hobby (grátis) |
| Admin Web | Vercel | Hobby (grátis) |
| Banco + Auth + Storage | Supabase | Free tier |
| Edge Functions | Supabase | Free tier |
| CI/CD | GitHub Actions | Free tier |
| DNS | Cloudflare | Free tier |

**Custo total: R$ 0** (decisão de arquitetura por custo zero)

---

## Deploy do Operator (PWA)

```yaml
# apps/operator/vercel.json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "framework": "vite",
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" }
      ]
    },
    {
      "source": "/manifest.json",
      "headers": [
        { "key": "Content-Type", "value": "application/manifest+json" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

**URLs:**
- Produção: `https://operator.tasukete.vercel.app`
- Preview: `https://operator-git-{branch}-jhin1v9.vercel.app` (auto por PR)

## Deploy do Admin

```yaml
# apps/admin/vercel.json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

**URLs:**
- Produção: `https://admin.tasukete.vercel.app`

## Variáveis de ambiente

### Operator (.env)

```bash
VITE_SUPABASE_URL=https://{project}.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_FACTORY_ID=uuid-da-factory  # embutido no build por factory
VITE_APP_VERSION=1.0.0
```

### Admin (.env)

```bash
VITE_SUPABASE_URL=https://{project}.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_APP_VERSION=1.0.0
```

**Segurança:** `VITE_*` são expostas no client (natureza do Vite). Apenas anon key — nunca service key.

## GitHub Actions (CI/CD)

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm build

  deploy-operator:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID_OPERATOR }}
          working-directory: ./apps/operator

  deploy-admin:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID_ADMIN }}
          working-directory: ./apps/admin
```

## Supabase deploy

```bash
# Edge Functions
supabase functions deploy login-operator
supabase functions deploy register-production
supabase functions deploy sync-batch
supabase functions deploy calculate-oee

# Migrations
supabase db push

# Configurar secrets das Edge Functions
supabase secrets set SERVICE_ROLE_KEY=xxx
```

## Ambientes

| Ambiente | Branch | URL | Banco |
|---|---|---|---|
| Production | `main` | `*.vercel.app` | Supabase production |
| Staging | `develop` | `*-staging.vercel.app` | Supabase staging (projeto separado) |
| Local | qualquer | `localhost:5173` | Supabase local (`supabase start`) |

## Rollback

```bash
# Vercel: redeploy de commit anterior
vercel rollback [deployment-url]

# Supabase: migration de rollback (ver 04-data-security/07-DATA-MIGRATIONS.md)
supabase migration new rollback_xxx
supabase db push
```

## Monitoramento de deploy

- Vercel: deploy logs no dashboard + notificações no Slack/Discord (fase 2)
- Supabase: logs de Edge Functions no dashboard
- Health check: `GET /health` retorna `{status: 'ok', version: '1.0.0'}`

*Próximo documento: `02-OBSERVABILITY-LOGGING.md`*
