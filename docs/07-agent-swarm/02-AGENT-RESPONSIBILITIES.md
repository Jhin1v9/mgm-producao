# 02-AGENT-RESPONSIBILITIES.md — Responsabilidades Detalhadas dos Agentes

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Formato de relatório por agente

Todo agente entrega relatório no fim de cada tarefa:

```markdown
## Relatório — [Nome da Tarefa]
**Agente:** [papel]
**Tempo:** [Xh]
**Status:** [done|blocked|needs-review]

### O que foi feito
- ...

### Como testei
- ...

### Arquivos alterados
- ...

### Bloqueios / dúvidas
- ...

### Próximo passo sugerido
- ...
```

---

## Coordinator — responsabilidades detalhadas

### Rotina diária
1. Ler `07-IMPLEMENTATION-PLAN.md`, identificar próxima tarefa desbloqueada
2. Verificar dependências (tarefa X precisa de Y pronto?)
3. Criar task no formato 08-AGENT-TASK-TEMPLATE
4. Atribuir ao agente correto
5. Acompanhar progresso (interim ack a cada 30min se tarefa longa)

### Decisões que pode tomar sozinho
- Reordenação de tarefas dentro da mesma fase
- Reatribuição de tarefa entre agentes (com justificativa)

### Decisões que NUNCA toma sozinho
- Mudança de requisito
- Mudança de arquitetura
- Skip de teste
- Deploy em produção

---

## Product Analyst — responsabilidades detalhadas

### Checklist de revisão por feature
```markdown
- [ ] FR correspondente existe no PRD?
- [ ] Acceptance criteria (Gherkin) passam?
- [ ] Strings i18n (es/pt/ca) presentes?
- [ ] Acessibilidade básica (labels, contraste)?
- [ ] Sem scope creep (não implementou além do pedido)?
```

### Gaps conhecidos (backlog)
Manter lista em `docs/gaps.md`:
```markdown
## Gaps do PRD
- [ ] FR-OP-009 (trocar turno) — não especificado UI de override
- [ ] FR-SUPERVISOR-010 (multi-factory) — falta tela de seleção de factory
```

---

## Operator Dev — responsabilidades detalhadas

### Setup inicial
```bash
cd apps/operator
pnpm create vite . --template vue-ts
pnpm add pinia vue-router @supabase/supabase-js dexie vue-i18n html5-qrcode
```

### Checklist por tela
```markdown
- [ ] Mobile-first (max-width 480px)
- [ ] Touch targets ≥ 48px
- [ ] Funciona offline (grava no IndexedDB)
- [ ] Trata estados de erro (rede, validação)
- [ ] i18n completo
- [ ] Teste unitário do store
```

### Padrões obrigatórios
```ts
// Toda ação de produção SEMPRE:
async function action() {
  // 1. Grava local primeiro
  await db.xxx.add(localRecord)
  // 2. Enfileira sync
  await db.syncQueue.add({...})
  // 3. Tenta sync
  await syncEngine.processQueue()
}
```

---

## Admin Dev — responsabilidades detalhadas

### Setup inicial
```bash
cd apps/admin
pnpm create vite . --template vue-ts
pnpm add pinia vue-router @supabase/supabase-js vue-i18n
```

### Checklist por tela
```markdown
- [ ] Desktop-first (min-width 1280px)
- [ ] Densidade alta (tabelas, não cards)
- [ ] Realtime conectado (ou fallback polling)
- [ ] Loading states (skeleton, não spinner)
- [ ] Empty states úteis
- [ ] Export funciona (CSV)
```

---

## Backend Dev — responsabilidades detalhadas

### Checklist por migration
```markdown
- [ ] Nome: YYYYMMDDHHMMSS_descricao.sql
- [ ] Testada com `supabase db reset`
- [ ] RLS habilitado em tabelas novas
- [ ] Índices em foreign keys e filtros comuns
- [ ] Constraints de negócio (CHECK)
- [ ] Comentários em colunas não-óbvias
```

### Checklist por Edge Function
```markdown
- [ ] Validação de input (Zod)
- [ ] Rate limiting (se pública)
- [ ] Logs estruturados (JSON)
- [ ] Tratamento de erro (nunca leak stack trace)
- [ ] Idempotência (se aplicável)
- [ ] Teste de integração
```

---

## Security Engineer — checklist de PR

```markdown
## Security Review
- [ ] Nenhum secret hardcoded
- [ ] RLS policy testada (usuário A não vê B)
- [ ] Input validado (Zod) antes de usar
- [ ] Output escapado (sem XSS)
- [ ] Rate limiting em endpoints públicos
- [ ] Dependências sem vulnerabilidades críticas
- [ ] Logs não contêm PII/senhas/tokens
```

## QA — checklist de PR

```markdown
## QA Review
- [ ] Testes unitários cobrem lógica nova
- [ ] Teste E2E do fluxo crítico (se aplicável)
- [ ] Cobertura não caiu
- [ ] Build passa
- [ ] Não quebrou testes existentes
```

## Integration Engineer — checklist de PR

```markdown
## Integration Review
- [ ] Sem conflitos de merge
- [ ] Tipos compartilhados atualizados
- [ ] Build do monorepo passa (`pnpm build`)
- [ ] CI verde
- [ ] Sem dependências circulares
```

*Próximo documento: `03-AI-DEVELOPMENT-RULES.md`*
