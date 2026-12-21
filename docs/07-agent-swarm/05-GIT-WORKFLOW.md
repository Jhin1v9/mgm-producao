# 05-GIT-WORKFLOW.md — Fluxo Git

> **Status:** MANDATORY
> **Última atualização:** 2026-12-21

---

## Estrutura de branches

```
main          ← produção (protegida)
  └── develop ← integração (opcional, pode usar main direto)
        └── feat/operator-qr-scanner
        └── feat/admin-oee-chart
        └── fix/sync-duplicate-id
        └── docs/api-contracts
```

## Regras por branch

| Branch | Quem cria | Merge via | Notas |
|---|---|---|---|
| `main` | — | PR obrigatório | Deploy automático |
| `feat/*` | Agente | PR → main | Nome descritivo |
| `fix/*` | Agente | PR → main | Referenciar bug |
| `docs/*` | Qualquer | PR → main | Pode ser direto se trivial |

## Fluxo de trabalho

### 1. Criar branch

```bash
git checkout main
git pull origin main
git checkout -b feat/operator-qr-scanner
```

### 2. Commitar cedo

```bash
# Após cada mudança funcional
git add apps/operator/src/views/ScannerView.vue
git commit -m "feat(operator): add QR scanner view with camera"

git add apps/operator/src/stores/scanner.ts
git commit -m "feat(operator): add scanner store with validation"
```

### 3. Push e PR

```bash
git push -u origin feat/operator-qr-scanner
# Abrir PR no GitHub com template:
```

```markdown
## O que foi feito
- Tela de scanner com câmera
- Validação de QR
- Integração com store de produção

## Como testei
- `pnpm test` — 12 testes passando
- `pnpm build` — build OK
- Teste manual no celular (Android 13, Chrome)

## Screenshots
[anexar prints]

## Checklist
- [ ] Testes passam
- [ ] Build passa
- [ ] Sem console.log
- [ ] i18n completo
- [ ] Acessibilidade básica

## Reviewers
@security-engineer (se tocou auth)
@qa (sempre)
```

### 4. Revisão e merge

- Mínimo 1 aprovação (2 se tocou em auth/RLS)
- CI verde (testes + build)
- Sem conflitos (Integration Engineer resolve se necessário)
- Squash merge (história limpa)

## Proteções do main

```yaml
# .github/settings.yml (via GitHub Settings app)
branches:
  - name: main
    protection:
      required_pull_request_reviews:
        required_approving_review_count: 1
      required_status_checks:
        strict: true
        contexts:
          - test
          - build
      enforce_admins: true
```

## Emergência (hotfix)

```bash
# 1. Branch direto da main
git checkout main
git pull
git checkout -b fix/critical-login-bug

# 2. Fix mínimo + teste
# ...

# 3. PR com label "hotfix" — revisão acelerada
# 4. Merge + deploy imediato
# 5. Post-mortem em docs/incidents/
```

## Conflitos de merge

| Situação | Quem resolve |
|---|---|
| Conflito simples (mesmo arquivo, mudanças próximas) | Integration Engineer |
| Conflito complexo (lógica de negócio) | Agentes envolvidos + Coordinator |
| Conflito em migration SQL | Backend Dev (nunca resolver sozinho) |

## NUNCA fazer

```bash
git push --force origin main          # ❌ destrói história
git push --force origin feat/minha    # ❌ a menos que seja SOZINHO na branch
git commit --amend origin/main        # ❌ reescreve história pública
git rebase main                       # ❌ em branch compartilhada
```

## Limpeza de branches

```bash
# Após merge, deletar branch
git branch -d feat/operator-qr-scanner
git push origin --delete feat/operator-qr-scanner

# Limpeza periódica (mensal)
git remote prune origin
```

*Próximo documento: `06-DEFINITION-OF-DONE.md`*
