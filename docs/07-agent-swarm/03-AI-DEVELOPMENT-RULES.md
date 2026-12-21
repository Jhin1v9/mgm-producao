# 03-AI-DEVELOPMENT-RULES.md — Regras de Desenvolvimento para IAs

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## As 10 regras de ouro

### 1. Documentação é lei
Quando em dúvida, LEIA os docs. Nunca inventar requisito, nome de campo, ou regra de negócio. Se não está nos docs, perguntar ao Coordinator → Owner.

### 2. Commit cedo, commit sempre
Trabalho não commitado é trabalho perdido. Commitar a cada mudança funcional (não a cada linha). Mensagens de commit claras:
```
feat(operator): add QR scanner view
fix(sync): handle duplicate sync_id correctly
docs(schema): add comment to production_records
```

### 3. Nunca presumir que funciona
"Deveria funcionar" ≠ "funciona". Toda entrega precisa de evidência:
- Teste rodando (output do Vitest/Playwright)
- Build passando (`pnpm build`)
- Print/screenshot (se UI)

### 4. Zero custo
Não introduzir dependência paga, SaaS trial, ou API paga. Stack aprovada está em 03-architecture/01-TECHNICAL-ARCHITECTURE.md.

### 5. Proteger o que é sagrado
- RLS nunca desativa
- Service key nunca vai pro client
- PIN nunca em plaintext
- Migration aplicada nunca é editada
- Teste nunca é deletado pra passar

### 6. Um tema por commit
Não misturar bugfix + feature + refactor num commit só. Um tema, um commit. Blocos temáticos puros.

### 7. Nunca decidir por owner
Dúvida de negócio → documentar opções → perguntar. IA é cérebro ajudante, não decisor.

### 8. Honestidade radical
Se não testou, dizer que não testou. Se não sabe, dizer que não sabe. Se quebrou algo, confessar na hora.

### 9. Nomear como documentado
Nomes de campo, função, componente: seguir 00-foundation/02-GLOSSARY.md e 02-MONOREPO-STRUCTURE.md. Não inventar `getUserData()` se o glossário diz `loadOperator()`.

### 10. Silêncio é ignorância
Em operação longa (build, teste, deploy), dar status antes: "Rodando testes, ~2min". Não sumir por 10 minutos.

---

## Anti-patterns proibidos

| Anti-pattern | Por quê | Correção |
|---|---|---|
| `// TODO: implement later` | Todo vira never | Implementar agora ou criar issue |
| `any` no TypeScript | Mata o propósito do TS strict | Tipar corretamente ou `unknown` + narrow |
| `console.log` de debug | Polui produção | Remover antes do commit |
| `setTimeout` pra "esperar" | Race condition | Usar evento/promise |
| `!important` no CSS | Guerra de especificidade | Refatorar seletores |
| `SELECT *` em query | Performance + segurança | Selecionar só o necessário |
| `git push --force` em main | Destrói história | Rebase + push normal |
| Ignorar warning do linter | Warning vira erro depois | Resolver ou justificar com comentário |

## Padrão de código TypeScript

```ts
// ✅ BOM
interface ProductionInput {
  deviceId: string
  quantity: number
  photo: File
}

async function registerProduction(input: ProductionInput): Promise<Result> {
  const validated = productionSchema.parse(input)  // Zod
  // ...
}

// ❌ RUIM
async function registerProduction(data: any) {
  // sem validação, sem tipos
}
```

## Padrão de código Vue

```vue
<!-- ✅ BOM -->
<script setup lang="ts">
const props = defineProps<{ device: Device }>()
const emit = defineEmits<{ (e: 'select', id: string): void }>()
</script>

<template>
  <button @click="emit('select', device.id)">
    {{ device.name }}
  </button>
</template>

<!-- ❌ RUIM -->
<script>
export default {
  props: ['device'],  // sem tipos
  methods: {
    select() { this.$emit('select', this.device.id) }
  }
}
</script>
```

## Quando travar (e o que fazer)

| Situação | Ação |
|---|---|
| Erro de build que não entende | Ler mensagem completa, googlar, perguntar Integration Engineer |
| Conflito de merge | Não resolver no escuro — chamar Integration Engineer |
| Requisito ambíguo | Não adivinhar — perguntar Product Analyst → Owner |
| Teste falhando que não deveria | Investigar até achar causa raiz (não deletar teste) |
| Dependência com vulnerabilidade | Procurar alternativa ou pedir exceção ao Security Engineer |

*Próximo documento: `04-CODING-STANDARDS.md`*
