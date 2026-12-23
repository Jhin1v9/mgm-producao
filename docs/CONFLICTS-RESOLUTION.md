# CONFLICTS-RESOLUTION.md — Resolução de Conflitos na Documentação

> **Status:** ATIVO
> **Última atualização:** 2026-12-21

---

## Conflito 1: Modo parceiro no OEE — ✅ RESOLVIDO

**Documentos em conflito:**
- `01-product/04-USER-FLOWS.md` (FLUXO 7): "Não conta no cálculo de OEE por turno (conta na factory)"
- `01-product/05-BUSINESS-RULES.md` (BR-TURNO-003): "Conta na factory, não no turno"

**Natureza do conflito:** Redundância mal formulada, não contradição real.

**Decisão (owner aprovou 2026-12-22):**

Modo parceiro **CONTA no OEE da factory** (BR-TURNO-003 prevalece), mas não aparece em rankings por turno.

**Correção aplicada em `04-USER-FLOWS.md`:** ✅ Feito

---

## Como reportar novo conflito

1. Abrir PR adicionando entrada neste arquivo
2. Descrever os documentos em conflito
3. Explicar a natureza (contradição real vs redundância vs ambiguidade)
4. Propor resolução com justificativa
5. Marcar como "aguardando owner" até decisão

---

## Histórico de conflitos resolvidos

| Data | Conflito | Resolução |
|---|---|---|
| 2026-12-22 | Modo parceiro no OEE | Conta na factory (BR-TURNO-003), não no ranking por turno |
| — | — | Nenhum resolvido ainda |
