# 14-PARCEIROS.md — Parceiros de Mesa e Parceiros Online

> **Status:** ✅ APROVADO — decisão funcional do owner 2026-12-25
> **Natureza:** relação operacional pública — **não é papel de autorização**

---

## A decisão em uma frase

PARCEIRO não é role. Os seis papéis de autorização
(`OWNER`, `CHEFE_FABRICA`, `SUPERVISOR`, `SOLDADOR`, `OPERARIO`, `MANTIMENTO`)
permanecem os únicos do `CHECK` de `profiles.role`. As parcerias são relações
operacionais entre trabalhadores, sem pedido, convite ou aceitação.

## Os dois tipos de relação

| Conceito | Significado |
|---|---|
| **PARCEIRO_DE_MESA** | Trabalhadores na **mesma mesa e no mesmo turno** |
| **PARCEIROS** (online) | **Todos os trabalhadores da fábrica** que estão online simultaneamente — relação **pública**, independente da mesa |

## O que todos os trabalhadores veem, em tempo real

- Quem está **online**
- Quem está com **turno ativo**
- Em **qual mesa** cada trabalhador está, quando aplicável
- **Quantas peças** cada trabalhador produziu
- **Atualizações da produção** enquanto o turno decorre

Atualização via Supabase Realtime (Postgres Changes) — sem precisar
atualizar a página. Ver regra transversal em `13-ASSISTENCIA-TECNICA.md`.

## Estados distintos (não confundir)

| Estado | Significado |
|---|---|
| **Online** | App aberto / heartbeat ativo |
| **Turno ativo** | `operator_shift` iniciado e dentro do horário |
| **Produzindo** | Registrando peças |

Alguém pode estar **online sem turno ativo** e **com turno ativo sem produzir
agora**. Os três são estados independentes.

## Regras técnicas

1. PARCEIRO **não é papel** — não entra no `CHECK` de `profiles.role`
2. **Sem** pedido de amizade, convite ou aceitação — visibilidade geral entre trabalhadores
3. Presença online, turno ativo e produção são **estados distintos**
4. Dados em **tempo real** (Realtime)
5. Visibilidade geral **sem expor**: PINs, credenciais, dados pessoais privados,
   informações administrativas restritas

## O que esta decisão substitui

- ❌ Turno virtual "PARCEIRO" (00:00–23:59) e coluna `is_partner_shift` em `shifts`
  — parceria não é turno
- ❌ "PARCEIRO é isolado, só produção própria" — visibilidade é pública entre
  trabalhadores da fábrica
- ❌ PRM-09 testando "PARCEIRO como papel" — parceria não concede nem nega
  autorização; vale a allowlist de papéis

---

*Documento vivo. Novos cenários via PR + aprovação do owner.*
