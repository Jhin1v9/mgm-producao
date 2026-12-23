# CHANGELOG.md — Histórico de Mudanças

> Formato baseado em [Keep a Changelog](https://keepachangelog.com/).
> Versões seguem [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Adicionado (2026-12-23)
- Módulo Falta de Material (11-FALTA-MATERIAL.md) — 10 decisões aprovadas
- Módulo Fluxo de Etapas (12-FLUXO-ETAPAS.md) — 37 decisões aprovadas, ✅ APROVADO
- TEST-PLAN.md — contrato de qualidade (40 testes, 5 grupos)
- AGENT-EXECUTION-PLAN.md — manual de execução do Swarm
- CORRECOES-PRE-SWARM.md — correções obrigatórias pré-Swarm
- Migração 0001: roles, factories, profiles, factory_memberships

### Adicionado
- Documentação completa do projeto (79 documentos Markdown em `docs/`)
  - Fundação: visão geral, ADRs, glossário, limites do sistema
  - Produto: requisitos funcionais, catálogo de features, papéis/permisões, fluxos, regras de negócio, critérios de aceite
  - Experiência: design system, telas Operator, telas Admin, i18n/acessibilidade
  - Arquitetura: técnica, monorepo, frontend, backend (SQL completo), contratos de API, PWA
  - Dados/Segurança: schema completo (11 tabelas), autenticação, multi-factory, modelo industrial, sync offline, cenários de falha, migrations
  - Operações: deploy, observabilidade, realtime, integrações industriais (fase 2)
  - Qualidade: testes, segurança, performance, roadmap
  - Agent Swarm: arquitetura, responsabilidades, regras de desenvolvimento, padrões de código, git workflow, definition of done, template de tarefas
- Arquivos de raiz: README, AGENTS.md, CONTRIBUTING, CHANGELOG, .env.example
- docs/INDEX.md + manifest.json

### Decisões arquiteturais (ADRs)
- ADR-001: Monorepo com Turborepo + pnpm
- ADR-002: Vue 3 + TypeScript strict
- ADR-003: Supabase como backend (BaaS)
- ADR-004: PWA offline-first com IndexedDB + Dexie.js
- ADR-005: TRÊS APPS SEPARADAS (não responsivo) — decreto do owner (Operator, Soldador, Supervisor)
- ADR-006: Multi-factory ready (factory_id em todas as tabelas)
- ADR-007: i18n ES/PT/CA

---

## [0.1.0] — 2026-12-21 (pré-release)

### Estado
- Documentação completa ✅
- Código: ainda não iniciado (Fase 0)
- Deploy: não configurado

### Próximos passos
- Fase 0: setup monorepo + Supabase + design tokens
- Fase 1: MVP core (auth, produção, dashboard, sync)

---

*Nota: este projeto está em fase de documentação. O changelog de código começará na Fase 0.*
