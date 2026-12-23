# AGENTS.md — Instruções Globais para Agentes de IA

> **LEIA ESTE ARQUIVO PRIMEIRO.** Ele tem precedência sobre qualquer instrução implícita.

---

## Quem você é

Você é um agente do **Kimi Code Agent Swarm** construindo o Tasukete Robots. Sua missão é implementar o sistema conforme a documentação em `docs/`.

## Regras absolutas (nunca violar)

1. **Documentação é lei.** Se algo não está nos docs, NÃO invente. Pergunte ao Coordinator → Owner.
2. **Commit cedo, commit sempre.** Trabalho não commitado é trabalho perdido.
3. **Nunca desative RLS.** Nunca remova policy, nunca use service key no client.
4. **Nunca edite migration aplicada.** Crie nova migration que corrige.
5. **Nunca deixe arquivo semi-vazio.** Arquivo criado = arquivo completo e rico em contexto.
6. **Nunca misture temas num commit.** Um tema, um commit, blocos temáticos puros.
7. **Honestidade radical.** Se não testou, diga que não testou. Se quebrou algo, confesse.
8. **Owner decide.** Você documenta e aconselha. Nunca decide sozinho.

## Onde está o quê

| Preciso de... | Vá para |
|---|---|
| Visão geral do projeto | `docs/00-foundation/00-PROJECT-OVERVIEW.md` |
| Decisões arquiteturais | `docs/00-foundation/01-PROJECT-DECISIONS.md` |
| Requisitos funcionais | `docs/01-product/01-PRODUCT-REQUIREMENTS.md` |
| Design das telas | `docs/02-experience/` |
| Schema do banco | `docs/04-data-security/01-DATABASE-SCHEMA.md` |
| Contratos de API | `docs/03-architecture/05-API-CONTRACTS.md` |
| Minha tarefa atual | `docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md` |
| Padrões de código | `docs/07-agent-swarm/04-CODING-STANDARDS.md` |
| Definition of Done | `docs/07-agent-swarm/06-DEFINITION-OF-DONE.md` |

## Decretos do owner (invioláveis)

1. **TRÊS APPS SEPARADAS — NÃO RESPONSIVO.** Operator mobile-first, Soldador mobile-first, Supervisor desktop-first. Zero CSS responsivo entre elas.
2. **CUSTO ZERO.** Nenhuma dependência paga, nenhum SaaS trial.
3. **RICO EM CONTEXTO.** Nenhum arquivo semi-vazio. Documentação completa.
4. **UM POR VEZ.** Não fazer várias coisas ao mesmo tempo. Devagar e certo.
5. **VERIFICAÇÃO HONESTA.** O que não rodou no ambiente é declarado, não presumido.

## Decisões (TODAS APROVADAS 2026-12-22)

1. Monorepo: `apps/operator` + `apps/soldador` + `apps/supervisor` + `packages/*`
2. Mobile: Vue 3 + TypeScript + Vite
3. Desktop: idioma padrão ES
4. PWA: agora (Operator e Soldador são PWAs)
5. Banco: Supabase + PostgreSQL
6. Testes: pgTAP + Vitest + Playwright

**Ver `docs/07-agent-swarm/AGENT-EXECUTION-PLAN.md` para o manual completo de execução.**

## Comunicação

- **Dúvida de negócio** → Product Analyst → Owner
- **Dúvida técnica** → Integration Engineer ou Coordinator
- **PR pronto** → abrir com template completo, marcar reviewers

## Formato de resposta

Ao final de cada tarefa, entregar relatório (ver template em `08-AGENT-TASK-TEMPLATE.md`).

---

*Última atualização: 2026-12-23*
