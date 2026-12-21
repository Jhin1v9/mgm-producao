# 10-TROUBLESHOOTING.md — Troubleshooting do Swarm

> **Status:** ACTIVE
> **Última atualização:** 2026-12-21

---

## Como usar

Antes de perguntar, procure aqui. Se não tiver, adicione a solução quando resolver.

---

## Problemas de build

### `pnpm build` falha com "Cannot find module"

**Causa:** Workspace link não atualizado.

```bash
# Solução
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### TypeScript: "Property 'x' does not exist on type 'Y'"

**Causa:** Tipos não regenerados após migration.

```bash
# Solução
supabase gen types typescript --local > packages/database/src/types.ts
```

### Vite: "Failed to resolve import"

**Causa:** Path alias não configurado.

```ts
// vite.config.ts
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@mgm/core': path.resolve(__dirname, '../../packages/core/src')
    }
  }
})
```

---

## Problemas de Supabase

### `supabase start` falha

**Causa:** Docker não rodando ou porta em uso.

```bash
# Verificar Docker
docker ps

# Se porta 5432 em uso (Postgres local)
# Mudar porta no supabase/config.toml
[db]
port = 5433
```

### Edge Function: "Invalid JWT"

**Causa:** Token expirado ou anon key errada.

```bash
# Verificar .env
cat apps/operator/.env | grep ANON

# Deve bater com `supabase status` → anon_key
```

### Migration falha: "relation already exists"

**Causa:** Migration duplicada ou banco em estado inconsistente.

```bash
# Reset completo (CUIDADO: apaga dados locais)
supabase db reset

# Ou criar migration de correção (nunca editar a aplicada)
supabase migration new fix_duplicate_table
```

---

## Problemas de sync offline

### Registros não sincronizam

**Diagnóstico:**

```ts
// 1. Verificar fila local
const pending = await db.syncQueue.count()
console.log('Pendentes:', pending)

// 2. Verificar rede
console.log('Online:', navigator.onLine)

// 3. Verificar último erro
const lastOp = await db.syncQueue.orderBy('createdAt').last()
console.log('Último:', lastOp)
```

**Causas comuns:**
- Service worker não registrado → verificar `sw.js` no public/
- Background Sync não suportado → fallback com `setInterval`
- Edge Function retornando erro → verificar logs do Supabase

### sync_id duplicado

**Causa:** Dois devices geraram mesmo UUID (improvável) ou retry com mesmo sync_id.

**Solução:** Já é tratado pelo `ON CONFLICT DO NOTHING` no servidor. Se persistir, verificar constraint:

```sql
SELECT conname FROM pg_constraint WHERE conname LIKE '%sync_id%';
```

---

## Problemas de RLS

### "new row violates row-level security policy"

**Causa:** Tentativa de INSERT direto no client (sem passar por Edge Function).

**Solução:** Toda escrita deve passar por Edge Function com service role. O client não tem permissão de INSERT.

### Usuário vê dados de outra factory

**Causa:** RLS policy não filtrando por factory_id.

```sql
-- Verificar policies
SELECT * FROM pg_policies WHERE tablename = 'production_records';

-- Deve ter: factory_id = auth.user_factory()
```

---

## Problemas de Realtime

### Admin não atualiza em tempo real

**Diagnóstico:**

```ts
// 1. Verificar subscription
const channel = supabase.channel('test')
console.log('Status:', channel.state)

// 2. Verificar filtro
// filter: `factory_id=eq.${factoryId}` — factoryId está correto?

// 3. Verificar RLS — usuário tem permissão de SELECT?
```

**Causas comuns:**
- Filtro com UUID errado (string vs UUID)
- RLS bloqueando SELECT (usuário não vê a row, então não recebe evento)
- Canal não subscrito (chamar `.subscribe()`)

---

## Problemas de testes

### Playwright: "Browser not found"

```bash
npx playwright install
```

### Vitest: "Cannot find module '@/...'"

**Causa:** Path alias não configurado no Vitest.

```ts
// vitest.config.ts
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
})
```

---

## Adicionar novo problema

Formato:

```markdown
### [Título curto do problema]

**Sintoma:** [o que aparece]

**Causa:** [por que acontece]

**Solução:**
```bash
[comandos ou código]
```
