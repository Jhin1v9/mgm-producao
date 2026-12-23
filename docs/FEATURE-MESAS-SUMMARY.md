# FEATURE-MESAS-SUMMARY.md — Resumo Visual da Feature Multi-Mesa

> **Status:** ✅ HISTÓRICO — conteúdo integrado em `02-experience/05-OPERATOR-MESAS.md` (aprovado 2026-12-21)
> **Última atualização:** 2026-12-21

---

## O que foi documentado

### 1. Interface por Mesa (Opção B aprovada)

```
┌─────────────────────────┐
│ 👤 0801 · Manhã · ONLINE │
├─────────────────────────┤
│                         │
│  ┌─ MESA 01 ─────────┐   │
│  │ ALSINA            │   │
│  │ ⏱ 23:45          │   │
│  │ Hoje: 15 boas     │   │
│  │       2 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]  [+1 RUIM]│  │
│  │ [🔄 TROCAR PEÇA] │   │
│  └───────────────────┘   │
│                         │
│  ┌─ MESA 02 ─────────┐   │
│  │ CONTENEDOR        │   │
│  │ ⏱ 08:12          │   │
│  │ Hoje: 7 boas      │   │
│  │       0 ruins      │   │
│  │                   │   │
│  │ [+1 BOA]  [+1 RUIM]│  │
│  │ [🔄 TROCAR PEÇA] │   │
│  └───────────────────┘   │
│                         │
│  ⏳ 2 pendentes de sync   │
└─────────────────────────┘
```

### 2. Peça BOA → +1 direto (sem foto, sem texto)

### 3. Peça RUIM → foto + texto + motivo obrigatórios

### 4. Memória inteligente: sugere os 2-3 motivos mais comuns daquela peça

### 5. Busca de motivos com foto de exemplo

### 6. Notificação em tempo real pro Admin/Supervisor

### 7. Novos papéis (fase 2): CHEFE_FABRICA, SUPERVISOR, SOLDADOR (futuro)

---

## Docs atualizados

| Doc | Mudança |
|---|---|
| `02-experience/05-OPERATOR-MESAS.md` | **NOVO** — design completo da interface |
| `01-product/01-PRODUCT-REQUIREMENTS.md` | Adicionado FR-MESA (7 reqs), FR-DEFECT (8 reqs), FR-ROLE (3 reqs fase 2) |
| `01-product/03-USER-ROLES-PERMISSIONS.md` | Adicionado CHEFE_FABRICA, SUPERVISOR, SOLDADOR na hierarquia |
| `01-product/02-FEATURES-CATALOG.md` | Adicionado 10 features MM-01 a MM-10 + 5 BE-11 a BE-15 |
| `03-architecture/05-API-CONTRACTS.md` | Adicionado POST /register-defect, GET /smart-shortcuts, GET /problem-reasons, canal defects |
| `docs/INDEX.md` | Adicionado 05-OPERATOR-MESAS.md |
| `docs/manifest.json` | Atualizado com novo doc |

---

## Schema novo (3 tabelas)

```sql
tables              -- mesas (MESA 01, MESA 02...)
production_defects  -- defeitos com foto, texto, motivo, análise
problem_reasons     -- motivos com foto de exemplo
```

---

## Pra aprovar

Se tá OK, responde "aprovado" que eu marco o doc como approved. Se quiser mudar algo (cores, textos, fluxo), me fala que eu ajusto.
