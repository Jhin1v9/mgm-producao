# DECISIONS-PENDING.md — Decisões Pendentes do Owner

> **Status:** ✅ APROVADAS + ALINHADAS
> **Última atualização:** 2026-12-22
> **Alinhamento:** Ver `DECISIONS-ALIGNED.md` — 4 confirmações críticas pré-Fase 0

---

## Como usar este arquivo

Cada decisão pendente bloqueia tarefas específicas do plano de implementação. O swarm NÃO deve avançar em tarefas bloqueadas sem aprovação explícita do owner.

**Para responder:** edite este arquivo, marque a decisão escolhida, e remova da lista de pendentes (ou mova para `DECISIONS-MADE.md` quando criado).

---

## Decisão 1: Estrutura do Monorepo

**Bloqueia:** Fase 0 (setup inicial)

**Opções:**

| Opção | Descrição | Prós | Contras |
|---|---|---|---|
| **A** (recomendada) | `apps/operator` + `apps/soldador` + `apps/supervisor` + `packages/{core,database,auth,api,shared,validation,i18n,design-tokens}` | Separação clara, 3 apps, 8 pacotes focados | 8 package.json pra manter |
| B | `apps/operator` + `apps/admin` + `packages/{shared,ui}` | Mais simples, só 2 pacotes | Menos granularidade, código duplicado |
| C | Sem monorepo — dois repos separados | Independência total | Drift de tipos, sync manual |

**Recomendação:** Opção A — 3 apps separadas (Operator, Soldador, Supervisor) conforme DECISIONS-ALIGNED.md.

**Decisão do owner:** ✅ **A** — pnpm + Turborepo (aprovado 2026-12-22)

---

## Decisão 2: Stack Mobile (Operator)

**Bloqueia:** Fase 1 (MVP core — tela de login)

**Opções:**

| Opção | Descrição | Prós | Contras |
|---|---|---|---|
| **A** (recomendada) | Vue 3 + Vite + PWA | Consistência com Admin, um só framework | Bundle maior que nativo |
| B | React + Vite + PWA | Ecossistema maior | Duas stacks no time |
| C | Flutter (nativo) | Performance nativa, um código p/ mobile+desktop | Terceira linguagem (Dart), curva de aprendizado |
| D | React Native + Expo | Nativo real | Complexidade de build, eject |

**Recomendação:** Opção A — Vue 3 já definido no ADR-002, PWA cobre offline-first.

**Decisão do owner:** ✅ **A** — Vue 3 + TypeScript + Vite, PWA (aprovado 2026-12-22)

---

## Decisão 3: Idioma Padrão do Desktop (Admin)

**Bloqueia:** Fase 1 (i18n setup)

**Opções:**

| Opção | Descrição | Prós | Contras |
|---|---|---|---|
| **A** (recomendada) | ES (espanhol) | Fábrica na Espanha, operários falam ES | Owner fala PT |
| B | PT (português) | Owner confortável | Operários espanhóis |
| C | CA (catalão) | Local (Sabadell/Barcelona) | Nem todos falam CA |

**Recomendação:** Opção A — ES é o idioma do chão de fábrica. Owner usa PT no dia a dia mas o Admin é mais pra dados do que pra texto.

**Decisão do owner:** ✅ **A** — Espanhol (ES) como idioma padrão (aprovado 2026-12-22)

---

## Decisão 4: PWA Agora ou Fase 2

**Bloqueia:** Fase 1 (decide se o Operator nasce como PWA completo ou web app simples)

**Opções:**

| Opção | Descrição | Prós | Contras |
|---|---|---|---|
| **A** (recomendada) | PWA completo desde o início | Offline-first nativo, installable, uma base só | Mais setup inicial (SW, manifest, IndexedDB) |
| B | Web app simples agora, PWA na fase 2 | Mais rápido pro MVP | Refactor pesado depois, offline é requisito crítico |

**Contexto:** O WiFi da fábrica é instável. Offline-first é requisito MUST no NFR-003. Fazer sem PWA primeiro = fazer duas vezes.

**Recomendação:** Opção A — PWA desde o dia 1. O custo extra de setup é menor que o refactor.

**Decisão do owner:** ✅ **A** — PWA desde a primeira versão, offline-first (aprovado 2026-12-22)

**Nota sobre Capacitor:** Começar com PWA puro. Se posteriormente precisar de funcionalidades nativas específicas, avaliar Capacitor sem comprometer a arquitetura.

---

## Resumo rápido pra responder

Copie, preencha e mande pro Coordinator:

```
DECISÕES DO OWNER — 2026-12-XX

1. Monorepo: [A/B/C]
2. Mobile: [A/B/C/D]
3. Idioma desktop: [A/B/C]
4. PWA: [A/B]

Observações: [se houver]
```


---

## ✅ Decisões aprovadas — Resumo executivo

| # | Decisão | Veredito | Data |
|---|---|---|---|
| 1 | Monorepo | **A** — pnpm + Turborepo | 2026-12-22 |
| 2 | Mobile | **A** — Vue 3 + TS + Vite, PWA | 2026-12-22 |
| 3 | Idioma desktop | **A** — Espanhol (ES) | 2026-12-22 |
| 4 | PWA | **A** — Desde v1, offline-first | 2026-12-22 |

**Capacitor:** PWA puro primeiro. Avaliar depois se precisar de nativo.

---

## ⚠️ Correção de modelo (2026-12-22)

**Não é uma decisão pendente — é uma correção de documentação.**

A hierarquia correta tem 2 dimensões:

```
AUTORIDADE ADMINISTRATIVA:  OWNER (máximo)
HIERARQUIA OPERACIONAL:     CHEFE_FABRICA > SUPERVISOR > SOLDADOR/OPERARIO
RELACIONAL:                 PARCEIRO (relação entre operários, não cargo)
```

Ver `01-product/03-USER-ROLES-PERMISSIONS.md` para o modelo completo.
