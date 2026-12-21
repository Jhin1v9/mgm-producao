# 09-QUICK-START.md — Quick Start do Agent Swarm

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## 3 passos pra começar

### 1. Clone e setup

```bash
git clone https://github.com/Jhin1v9/mgm-producao.git
cd mgm-producao
pnpm install
supabase start
supabase db reset
```

### 2. Leia os docs obrigatórios (30 min)

| Ordem | Doc | Por quê |
|---|---|---|
| 1 | `AGENTS.md` (raiz) | Regras absolutas |
| 2 | `docs/INDEX.md` | Mapa da documentação |
| 3 | `docs/07-agent-swarm/03-AI-DEVELOPMENT-RULES.md` | 10 regras de ouro |
| 4 | `docs/07-agent-swarm/07-IMPLEMENTATION-PLAN.md` | O que fazer primeiro |

### 3. Comece pela Fase 0

A primeira tarefa é **TASK-0.1: Setup do monorepo** (ver IMPLEMENTATION-PLAN).

---

## Setup da Fase 0 (detalhado)

### Passo 1: Inicializar monorepo

```bash
# Na raiz do repo
pnpm init

# Criar estrutura
mkdir -p apps/operator apps/admin packages/{core,database,auth,api,shared,validation,i18n,design-tokens} supabase/{migrations,functions}

# pnpm-workspace.yaml
cat > pnpm-workspace.yaml << 'EOF'
packages:
  - "apps/*"
  - "packages/*"
EOF

# turbo.json
cat > turbo.json << 'EOF'
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "test": { "dependsOn": ["build"] },
    "dev": { "cache": false, "persistent": true }
  }
}
EOF
```

### Passo 2: Setup apps/operator

```bash
cd apps/operator
pnpm create vite . --template vue-ts
pnpm add pinia vue-router @supabase/supabase-js dexie vue-i18n html5-qrcode zod
pnpm add -D @playwright/test vitest
```

### Passo 3: Setup apps/admin

```bash
cd ../admin
pnpm create vite . --template vue-ts
pnpm add pinia vue-router @supabase/supabase-js vue-i18n zod
pnpm add -D @playwright/test vitest
```

### Passo 4: Setup packages

```bash
cd ../../packages/core
pnpm init
# ... (repetir para cada package, ver 03-architecture/02-MONOREPO-STRUCTURE.md)
```

### Passo 5: Supabase local

```bash
cd ../../
supabase init
supabase start
# Copiar URL e anon key do output para .env
```

### Passo 6: Verificar

```bash
pnpm install
pnpm build
# Deve passar sem erros
```

---

## Primeira tarefa do swarm (TASK-0.1)

**Agente:** Integration Engineer
**Estimativa:** 2h

### O que entregar
- [ ] Monorepo funcional (`pnpm build` passa)
- [ ] Duas apps Vue 3 criadas (operator + admin)
- [ ] 8 packages criados com package.json
- [ ] Supabase local rodando
- [ ] CI/CD básico (GitHub Actions)

### Critério de pronto
```bash
pnpm install && pnpm build
# Exit code 0
```

---

## Erros comuns no setup

| Erro | Causa | Solução |
|---|---|---|
| `ERR_PNPM_WORKSPACE_PKG_NOT_FOUND` | package.json com nome errado | Verificar `name` em cada package.json |
| `Cannot find module '@mgm/core'` | Workspace link não criado | Rodar `pnpm install` na raiz |
| `supabase: command not found` | CLI não instalado | `npm install -g supabase` |
| Port 5432 em uso | Postgres local rodando | `supabase stop` ou mudar porta |

---

## Checklist de sanity (rode antes de qualquer tarefa)

```bash
# 1. Build passa
pnpm build

# 2. Testes passam
pnpm test

# 3. Supabase local ok
supabase status

# 4. Sem erros de lint
pnpm lint
```

Se qualquer um falhar → NÃO comece tarefa nova. Resolva primeiro.

---

## Contatos

| Problema | Quem chamar |
|---|---|
| Setup quebrado | Integration Engineer |
| Requisito ambíguo | Product Analyst → Owner |
| Decisão de negócio | Coordinator → Owner |
| Conflito de merge | Integration Engineer |
| Suspeita de segurança | Security Engineer |
