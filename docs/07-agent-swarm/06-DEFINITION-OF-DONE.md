# 06-DEFINITION-OF-DONE.md — Definition of Done

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## DoD Universal (toda tarefa)

- [ ] Código implementado seguindo 04-CODING-STANDARDS.md
- [ ] Commitado com mensagem seguindo 05-GIT-WORKFLOW.md
- [ ] Testes unitários passando (`pnpm test`)
- [ ] Build passando (`pnpm build`)
- [ ] Sem `console.log` de debug
- [ ] Sem segredos no código (grep por patterns)
- [ ] Documentação atualizada (se mudou comportamento)

## DoD por tipo de tarefa

### Feature de UI (Operator/Admin)

- [ ] Mobile-first (Operator) ou desktop-first (Admin)
- [ ] Touch targets ≥ 48px (Operator)
- [ ] Estados de loading/erro/vazio
- [ ] i18n: strings em es/pt/ca
- [ ] Acessibilidade: labels, contraste, foco visível
- [ ] Teste E2E do fluxo principal (se crítico)

### Edge Function / Backend

- [ ] Validação de input (Zod)
- [ ] Rate limiting (se endpoint público)
- [ ] Logs estruturados
- [ ] Tratamento de erro (não leak stack trace)
- [ ] Idempotência (se aplicável)
- [ ] Teste de integração
- [ ] RLS policy testada (se tabela nova)

### Migration SQL

- [ ] Nome correto (YYYYMMDDHHMMSS_desc.sql)
- [ ] Testada com `supabase db reset`
- [ ] Rollback testado ou justificativa
- [ ] Tipos TypeScript regenerados
- [ ] RLS habilitado (se tabela nova)

### Bug fix

- [ ] Teste que reproduz o bug (antes do fix)
- [ ] Fix que faz o teste passar
- [ ] Regressão: outros testes não quebram
- [ ] Root cause documentado no PR

## DoD de release (fase completa)

- [ ] Todas as tarefas da fase com DoD universal
- [ ] Testes E2E críticos passando
- [ ] Security review completo (checklist 02-SECURITY-TESTING.md)
- [ ] Performance: métricas da 03-PERFORMANCE-RELIABILITY.md verificadas
- [ ] Deploy em staging testado
- [ ] Owner aprovou (aceite E2E ao vivo)
- [ ] Tag de versão criada (`git tag v1.0.0`)

## Aceite do owner (regra de ouro)

**Fase só fecha com aceite E2E provado ao vivo.** Não basta "tests passam" — o owner precisa usar a feature e confirmar que funciona no mundo real.

Formato do aceite:
```markdown
## Aceite — [Nome da Fase]
**Data:** 2026-XX-XX
**Owner:** Abner

### Testado ao vivo
- [ ] Login com matrícula 0801 ✅
- [ ] Registro de produção com foto ✅
- [ ] Dashboard atualiza em tempo real ✅

### Aprovado para produção
SIM / NÃO (se não, motivo)
```

## Métricas de qualidade (meta)

| Métrica | Mínimo | Como medir |
|---|---|---|
| Cobertura de testes (packages) | 70% | `vitest --coverage` |
| Cobertura de testes (validation) | 90% | `vitest --coverage` |
| Build time | < 2min | CI logs |
| Zero vulnerabilidades críticas | 0 | `pnpm audit` |
| Zero TODOs em código | 0 | `grep -r "TODO" src/` |

*Próximo documento: `08-AGENT-TASK-TEMPLATE.md`*
