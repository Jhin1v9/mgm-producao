# 04-CODING-STANDARDS.md — Padrões de Código

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## TypeScript

### Configuração obrigatória (tsconfig.json)

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### Convenções de nomenclatura

| Tipo | Convenção | Exemplo |
|---|---|---|
| Arquivos | kebab-case | `user-flows.md` |
| Componentes Vue | PascalCase | `ProductionForm.vue` |
| Funções | camelCase | `registerProduction` |
| Variáveis | camelCase | `pendingCount` |
| Constants | SCREAMING_SNAKE | `MAX_RETRY_ATTEMPTS` |
| Tipos/Interfaces | PascalCase | `interface ProductionRecord` |
| Enums | PascalCase | `enum DeviceStatus` |
| Banco (SQL) | snake_case | `production_records` |

### Tipagem estrita

```ts
// ✅ BOM — tipos exatos
type DeviceStatus = 'pendente' | 'em_producao' | 'concluido'

interface Device {
  id: string
  qrCode: string
  status: DeviceStatus
  createdAt: string  // ISO 8601
}

// ❌ RUIM — string solta
interface Device {
  status: string  // pode ser qualquer coisa
}
```

### Null safety

```ts
// ✅ BOM — early return
function getOperatorName(op: Operator | null): string {
  if (!op) return 'Desconhecido'
  return op.fullName
}

// ✅ BOM — optional chaining + fallback
const name = operator?.profile?.fullName ?? 'Sem nome'

// ❌ RUIM — sem checagem
const name = operator.profile.fullName  // crash se null
```

---

## Vue 3

### Estrutura de componente (ordem obrigatória)

```vue
<script setup lang="ts">
// 1. Imports (externos → internos)
// 2. Props/Emits
// 3. Stores
// 4. Estado local
// 5. Computed
// 6. Watchers
// 7. Métodos
// 8. Lifecycle hooks
</script>

<template>
  <!-- estrutura clara, sem lógica complexa -->
</template>

<style scoped>
/* ou unscoped se necessário (justificar) */
</style>
```

### Reatividade

```ts
// ✅ BOM — ref para primitivos, reactive para objetos
const count = ref(0)
const form = reactive({ name: '', email: '' })

// ❌ RUIM — desestruturar reactive (perde reatividade)
const { name } = reactive({ name: '' })  // name não é reativo!

// ✅ BOM — computed para derivados
const fullName = computed(() => `${firstName.value} ${lastName.value}`)

// ❌ RUIM — método que deveria ser computed
function getFullName() { return `${firstName.value} ${lastName.value}` }  // não cacheia
```

### Props: validação obrigatória

```ts
// ✅ BOM — tipos + defaults + validadores
const props = withDefaults(defineProps<{
  device: Device
  quantity?: number
  readonly?: boolean
}>(), {
  quantity: 1,
  readonly: false
})

// ❌ RUIM — sem tipo
const props = defineProps(['device', 'quantity'])
```

---

## SQL

### Migrations

```sql
-- Nome: YYYYMMDDHHMMSS_descricao_curta.sql
-- 20261221000000_add_photo_quality.sql

BEGIN;

-- 1. Nova coluna com default
ALTER TABLE production_records 
ADD COLUMN photo_quality TEXT NOT NULL DEFAULT 'good';

-- 2. Constraint
ALTER TABLE production_records 
ADD CONSTRAINT chk_photo_quality 
CHECK (photo_quality IN ('good', 'blurry', 'dark'));

-- 3. Índice
CREATE INDEX idx_production_quality ON production_records(photo_quality) 
WHERE photo_quality != 'good';

COMMIT;
```

### Queries

```sql
-- ✅ BOM — nomeado, filtrado, limitado
SELECT id, qr_code, status
FROM devices
WHERE factory_id = $1
  AND status = 'pendente'
ORDER BY due_date
LIMIT 50;

-- ❌ RUIM — SELECT *, sem filtro
SELECT * FROM devices;
```

---

## CSS

### Design tokens obrigatórios

```css
/* ✅ BOM — usa tokens */
.button {
  background: var(--color-primary);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}

/* ❌ RUIM — hardcode */
.button {
  background: #2563EB;
  padding: 12px 16px;
  border-radius: 8px;
}
```

### BEM para classes complexas

```css
/* ✅ BOM — BEM */
.production-card { }
.production-card__header { }
.production-card__title { }
.production-card--active { }

/* ❌ RUIM — aninhamento profundo */
.card .header .title { }
```

---

## Git

### Mensagens de commit

```
tipo(escopo): descrição curta

Corpo opcional com mais detalhes.
```

| Tipo | Quando |
|---|---|
| `feat` | Nova feature |
| `fix` | Bug fix |
| `docs` | Só documentação |
| `refactor` | Mudança de código sem mudar comportamento |
| `test` | Adicionar/modificar testes |
| `chore` | Configuração, dependências |

### Exemplos

```
feat(operator): add QR scanner with camera
fix(sync): prevent duplicate sync_id insertion
docs(schema): document production_records constraints
refactor(auth): extract pin validation to shared function
test(e2e): add offline production flow test
chore(deps): update vite to 5.0
```

*Próximo documento: `05-GIT-WORKFLOW.md`*
