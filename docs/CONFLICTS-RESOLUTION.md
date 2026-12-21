# CONFLICTS-RESOLUTION.md — Resolução de Conflitos na Documentação

> **Status:** ATIVO
> **Última atualização:** 2026-12-21

---

## Conflito 1: Modo parceiro no OEE

**Documentos em conflito:**
- `01-product/04-USER-FLOWS.md` (FLUXO 7): "Não conta no cálculo de OEE por turno (conta na factory)"
- `01-product/05-BUSINESS-RULES.md` (BR-TURNO-003): "Conta na factory, não no turno"

**Natureza do conflito:** Redundância mal formulada, não contradição real. Ambos dizem que conta na factory, mas USER-FLOWS pode ser lido como "não conta no OEE".

**Decisão recomendada (aguardando owner):**

Modo parceiro **CONTA no OEE da factory** (BR-TURNO-003 prevalece), porque:
1. A produção aconteceu e consome recursos (tempo de célula, energia, material)
2. Excluir do OEE inflaria artificialmente a métrica
3. O correto é medir a produção real vs planejada, independente de quem produziu

**Correção a aplicar quando owner confirmar:**

Em `04-USER-FLOWS.md`, FLUXO 7, trocar:
```
- Não conta no cálculo de OEE por turno (conta na factory)
```
Por:
```
- Conta no OEE da factory (BR-TURNO-003), mas não aparece em rankings por turno
```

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
| — | — | Nenhum resolvido ainda |
