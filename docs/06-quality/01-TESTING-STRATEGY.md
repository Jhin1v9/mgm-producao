# 01-TESTING-STRATEGY.md — Estratégia de Testes

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Pirâmide de testes

```
        ╱ E2E (Playwright) ╲        ← poucos, críticos
       ╱   Integration       ╲      ← alguns, APIs
      ╱     Unit (Vitest)     ╲    ← muitos, lógica pura
     ╱──────────────────────────╲
```

| Tipo | Ferramenta | Cobertura alvo | Onde roda |
|---|---|---|---|
| Unit | Vitest | > 70% em packages/* | CI (todo push) |
| Integration | Vitest + Supabase local | Fluxos de API | CI (todo push) |
| E2E | Playwright | 5 fluxos críticos | CI (main) + manual |

---

## Testes unitários (Vitest)

### O que testar

```ts
// packages/validation/src/production.test.ts
import { describe, it, expect } from 'vitest'
import { productionSchema } from './production'

describe('productionSchema', () => {
  it('aceita produção válida', () => {
    const valid = {
      deviceId: 'uuid',
      quantity: 10,
      photo: new File(['...'], 'photo.jpg')
    }
    expect(() => productionSchema.parse(valid)).not.toThrow()
  })

  it('rejeita quantidade zero', () => {
    const invalid = { deviceId: 'uuid', quantity: 0 }
    expect(() => productionSchema.parse(invalid)).toThrow(/quantity/)
  })

  it('rejeita quantidade negativa', () => {
    const invalid = { deviceId: 'uuid', quantity: -5 }
    expect(() => productionSchema.parse(invalid)).toThrow()
  })
})
```

### O que NÃO testar
- Componentes Vue triviais (só wrappers)
- CSS
- Configuração de build

## Testes de integração

```ts
// supabase/tests/register-production.test.ts
import { describe, it, expect, beforeAll } from 'vitest'
import { createClient } from '@supabase/supabase-js'

describe('register-production Edge Function', () => {
  it('registra produção com sync_id único', async () => {
    const response = await fetch('/functions/v1/register-production', {
      method: 'POST',
      body: JSON.stringify({
        syncId: crypto.randomUUID(),
        deviceQr: 'TEST-001',
        quantity: 5
      })
    })

    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.status).toBe('confirmed')
  })

  it('retorna duplicate_ignored para sync_id repetido', async () => {
    const syncId = crypto.randomUUID()

    // Primeira chamada
    await fetch('/functions/v1/register-production', {
      method: 'POST',
      body: JSON.stringify({ syncId, deviceQr: 'TEST-002', quantity: 1 })
    })

    // Segunda chamada (mesmo syncId)
    const response = await fetch('/functions/v1/register-production', {
      method: 'POST',
      body: JSON.stringify({ syncId, deviceQr: 'TEST-002', quantity: 1 })
    })

    const data = await response.json()
    expect(data.status).toBe('duplicate_ignored')
  })
})
```

## Testes E2E (Playwright)

### Fluxos críticos cobertos

| ID | Fluxo | Prioridade |
|---|---|---|
| E2E-1 | Login operário → registrar produção → aparece no Admin | 🔴 Crítico |
| E2E-2 | Login operário offline → produção → sync → aparece no Admin | 🔴 Crítico |
| E2E-3 | Login owner → ver dashboard OEE | 🟡 Alto |
| E2E-4 | Registrar parada → finalizar → reflete no OEE | 🟡 Alto |
| E2E-5 | Bloqueio de PIN após 5 tentativas | 🟢 Médio |

### Exemplo E2E-1

```ts
// e2e/production-flow.spec.ts
import { test, expect } from '@playwright/test'

test('operário registra produção e owner vê no admin', async ({ browser }) => {
  // Context 1: Operator (mobile viewport)
  const operatorCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },  // iPhone 13
    permissions: ['camera']
  })
  const operatorPage = await operatorCtx.newPage()

  // Context 2: Admin (desktop viewport)
  const adminCtx = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  })
  const adminPage = await adminCtx.newPage()

  // 1. Operário loga
  await operatorPage.goto('/login')
  await operatorPage.fill('[name=matricula]', '0801')
  await operatorPage.fill('[name=pin]', '1234')
  await operatorPage.click('button[type=submit]')

  // 2. Registra produção
  await operatorPage.click('text=Iniciar produção')
  await operatorPage.fill('[name=deviceQr]', 'TEST-DISP-001')
  await operatorPage.click('text=Confirmar')
  await operatorPage.click('text=Finalizar')
  await operatorPage.setInputFiles('[name=photo]', 'test/fixtures/photo.jpg')
  await operatorPage.fill('[name=quantity]', '10')
  await operatorPage.click('text=Confirmar')

  await expect(operatorPage.locator('text=Registrado')).toBeVisible()

  // 3. Owner vê no Admin
  await adminPage.goto('/login')
  await adminPage.fill('[name=email]', 'owner@mgm.com')
  await adminPage.fill('[name=password]', 'password')
  await adminPage.click('button[type=submit]')

  await adminPage.goto('/dashboard')
  await expect(adminPage.locator('text=TEST-DISP-001')).toBeVisible({ timeout: 10000 })
  await expect(adminPage.locator('text=10')).toBeVisible()
})
```

## Testes de RLS (segurança)

```ts
// integration/rls.test.ts
describe('RLS policies', () => {
  it('operário da factory A não vê produção da factory B', async () => {
    // Login como operário da factory A
    const clientA = await loginAsOperator('0801', 'factory-a')

    // Tenta ler produção da factory B
    const { data, error } = await clientA
      .from('production_records')
      .select('*')
      .eq('factory_id', 'uuid-factory-b')

    expect(data).toHaveLength(0)
    expect(error).toBeNull()
  })

  it('operário não pode inserir direto (só via Edge Function)', async () => {
    const { error } = await clientA
      .from('production_records')
      .insert({ device_id: 'uuid', quantity: 1 })

    expect(error).not.toBeNull()
    expect(error.code).toBe('42501')  // insufficient_privilege
  })
})
```

## Cobertura mínima por pacote

| Pacote | Cobertura mínima | Crítico? |
|---|---|---|
| packages/validation | 90% | ✅ Sim — validação de entrada |
| packages/core (utils) | 80% | ✅ Sim — cálculo de OEE |
| packages/auth | 75% | ✅ Sim — segurança |
| apps/operator (stores) | 70% | ✅ Sim — lógica offline |
| apps/admin (components) | 50% | Não — UI trivial |

## CI/CD

```yaml
# .github/workflows/test.yml
- run: pnpm test:unit        # Vitest
- run: pnpm test:integration # Supabase local
- run: pnpm test:e2e         # Playwright (só na main)
```

*Próximo documento: `02-SECURITY-TESTING.md`*
