# CONTRIBUTING.md — Como Contribuir

> **Última atualização:** 2026-12-21

---

## Quem contribui

- **Agentes do swarm** (Kimi Code Agent Swarm) — seguem `AGENTS.md` + `docs/07-agent-swarm/`
- **Humanos** (owner, devs) — este arquivo

## Setup do ambiente

```bash
# 1. Clone
git clone https://github.com/Jhin1v9/mgm-producao.git
cd mgm-producao

# 2. pnpm (obrigatório — não usar npm/yarn)
corepack enable
pnpm install

# 3. Supabase CLI
npm install -g supabase
supabase login

# 4. Supabase local (para dev)
supabase start
supabase db reset  # migrations + seed
```

## Workflow

1. **Pegar tarefa:** ver `docs/07-agent-swarm/07-IMPLEMENTATION-PLAN.md`
2. **Criar branch:** `feat/nome-da-feature` ou `fix/nome-do-bug`
3. **Implementar:** seguindo `docs/07-agent-swarm/04-CODING-STANDARDS.md`
4. **Testar:** `pnpm test` + `pnpm build`
5. **PR:** com template completo, marcar reviewers
6. **Merge:** squash merge após aprovação

## Regras de contribuição

- Um tema por commit (blocos temáticos puros)
- Nenhum arquivo semi-vazio — código ou documentação completa
- Testes obrigatórios para lógica nova
- i18n (es/pt/ca) obrigatório para strings novas
- Documentação atualizada se comportamento mudou

## Reportar bugs

Abrir issue com:
- Descrição do comportamento esperado vs real
- Passos para reproduzir
- Ambiente (OS, browser, versão do app)
- Logs/screenshots se possível

## Sugerir features

Abrir issue com:
- Problema que resolve
- Proposta de solução
- Referência a qual FR do PRD atende (se aplicável)

## Código de conduta

- Respeito acima de tudo
- Críticas ao código, não à pessoa
- Honestidade: se quebrou algo, avise
- Custo zero: não proponha dependências pagas sem justificativa forte
