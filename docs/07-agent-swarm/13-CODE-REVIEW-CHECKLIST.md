# 13-CODE-REVIEW-CHECKLIST.md — Checklist de Revisão de Código

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## Como usar

Todo PR passa por revisão. Este checklist é o guia. Marque cada item ou justifique por que não se aplica.

---

## Checklist Universal (todo PR)

### Código
- [ ] Segue 04-CODING-STANDARDS.md (nomenclatura, estrutura, tipos)
- [ ] TypeScript strict sem `any` (ou justificado)
- [ ] Sem `console.log` de debug
- [ ] Sem código comentado morto
- [ ] Funções pequenas (< 50 linhas) ou justificativa
- [ ] Sem magic numbers (usar constants)

### Git
- [ ] Mensagens de commit seguem 05-GIT-WORKFLOW.md
- [ ] Um tema por commit (ou squash no merge)
- [ ] Branch nomeada corretamente (`feat/`, `fix/`, `docs/`)

### Testes
- [ ] Testes unitários para lógica nova
- [ ] Testes passam localmente (`pnpm test`)
- [ ] Cobertura não caiu significativamente

### Documentação
- [ ] Docs atualizados se comportamento mudou
- [ ] Comentários em código não-óbvio
- [ ] JSDoc em funções públicas de packages

---

## Checklist por tipo de mudança

### UI (Operator/Admin)

- [ ] Design tokens usados (não hardcode de cores/espaçamento)
- [ ] i18n: strings em es/pt/ca
- [ ] Estados: loading, erro, vazio
- [ ] Acessibilidade: labels, contraste, foco
- [ ] Mobile: touch targets ≥ 48px (Operator) / Desktop: densidade (Admin)

### Backend (Edge Function / Migration)

- [ ] Validação de input (Zod)
- [ ] Tratamento de erro (não leak stack trace)
- [ ] Logs estruturados (JSON)
- [ ] Rate limiting (se endpoint público)
- [ ] Idempotência (se aplicável)
- [ ] RLS policy testada (se tabela nova)
- [ ] Migration testada com `supabase db reset`

### Segurança (se tocou auth/RLS/API)

- [ ] Security Engineer revisou
- [ ] Sem secret hardcoded
- [ ] RLS policy não foi enfraquecida
- [ ] Input validado antes de usar
- [ ] Output escapado (sem XSS)

### Performance (se tocou query/render)

- [ ] Query tem índice apropriado
- [ ] N+1 evitado (eager loading ou batch)
- [ ] Componente não re-renderiza desnecessariamente
- [ ] Bundle size não aumentou significativamente

---

## Checklist de merge

- [ ] CI verde (testes + build)
- [ ] 1 aprovação mínimo (2 se auth/RLS/API)
- [ ] Sem conflitos com main
- [ ] Squash merge (história limpa)
- [ ] Branch deletada após merge

---

## Comentários de revisão

### Como escrever

| ❌ Ruim | ✅ Bom |
|---|---|
| "isso tá errado" | "Essa função pode retornar null — adicionar early return?" |
| "muda isso" | "Sugiro extrair para constante `MAX_RETRIES` — mais legível" |
| "???" | "Não entendi a lógica aqui — pode explicar ou adicionar comentário?" |

### Severidade

| Tag | Significado | Ação |
|---|---|---|
| `[blocker]` | Impede merge | Deve resolver antes |
| `[suggestion]` | Melhoria opcional | Pode mergear sem |
| `[question]` | Dúvida de entendimento | Responder, não necessariamente mudar |
| `[nit]` | Detalhe menor | Ignorar se pressa |

---

## Exemplo de revisão completa

```markdown
## Review — feat/operator-qr-scanner

### Universal
- [x] Código segue padrões
- [x] Sem console.log
- [x] Testes passam

### UI
- [x] Touch targets OK (56px)
- [x] i18n completo
- [suggestion] Adicionar haptic feedback no scan (vibration API)

### Segurança
- [x] Sem secrets
- [x] Input validado

### Comentários
- [suggestion] `QRScanner.vue:42` — considerar usar `ref` ao invés de `reactive` para primitivo
- [question] Por que `setTimeout` de 500ms em `useScanner.ts:78`? Não dá pra usar evento?

**Veredito:** ✅ Aprovado com sugestões
```
