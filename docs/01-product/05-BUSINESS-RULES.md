# 05-BUSINESS-RULES.md — Regras de Negócio

> **Status:** DRAFT — **CONFLITO CONHECIDO com 04-USER-FLOWS (ver nota final)**
> **Última atualização:** 2026-12-21

---

## BR-PROD — Produção

| ID | Regra | Exceção |
|---|---|---|
| BR-PROD-001 | Dispositivo só pode ter UMA produção ativa por vez | — |
| BR-PROD-002 | Foto é obrigatória para finalizar produção | Modo parceiro: foto opcional |
| BR-PROD-003 | Tempo mínimo de produção: 1 minuto (anti-fraude) | — |
| BR-PROD-004 | Tempo máximo sem atividade: 4h (auto-finaliza com flag revisão) | — |
| BR-PROD-005 | Quantidade deve ser > 0 e ≤ capacidade da célula | — |
| BR-PROD-006 | Operário só produz na célula designada no turno | Modo parceiro: qualquer célula |

## BR-TURNO — Turnos

| ID | Regra | Exceção |
|---|---|---|
| BR-TURNO-001 | Operário vinculado a 1 turno por dia | Troca manual com justificativa |
| BR-TURNO-002 | Turnos: Manhã (06-14), Tarde (14-22), Noite (22-06) | Horários configuráveis por factory |
| BR-TURNO-003 | **Modo parceiro: produção sem vínculo de turno** | Conta na factory, não no turno |
| BR-TURNO-004 | Registro de turno é obrigatório antes de produzir | Modo parceiro usa "turno_parceiro" virtual |
| BR-TURNO-005 | Troca de turno só no início do próximo | Admin pode override com senha |

## BR-PARCEIRO — Parceiros

| ID | Regra |
|---|---|
| BR-PARCEIRO-001 | Parceiro tem matrícula especial (9xxx) |
| BR-PARCEIRO-002 | Login de parceiro ativa modo parceiro automaticamente |
| BR-PARCEIRO-003 | Produção de parceiro é marcada com `is_partner = true` |
| BR-PARCEIRO-004 | Parceiro não aparece em ranking de operários |
| BR-PARCEIRO-005 | Parceiro pode operar qualquer célula (sem vínculo) |

## BR-DEF — Paradas (downtime)

| ID | Regra |
|---|---|
| BR-DEF-001 | Parada deve ter motivo obrigatório |
| BR-DEF-002 | Parada > 30 min gera alerta no Admin |
| BR-DEF-003 | Parada > 2h exige justificativa do operário ao finalizar |
| BR-DEF-004 | Múltiplas paradas seguidas mesmo motivo = alerta de problema recorrente |
| BR-DEF-005 | Tempo de parada conta na disponibilidade do OEE |

## BR-APROVACAO — Aprovações e revisão

| ID | Regra |
|---|---|
| BR-APROVACAO-001 | Registros com flag `manual_review` precisam de aprovação do Admin |
| BR-APROVACAO-002 | Conflito de sync (mesmo dispositivo, 2 operários) → manual_review |
| BR-APROVACAO-003 | Auto-finalização por timeout (BR-PROD-004) → manual_review |
| BR-APROVACAO-004 | Admin aprova/rejeita com comentário obrigatório |

## BR-OEE — Cálculo de OEE

```
OEE = Disponibilidade × Performance × Qualidade

Disponibilidade = (Tempo planejado - Tempo parado) / Tempo planejado
Performance = (Tempo ciclo ideal × Quantidade produzida) / Tempo operando
Qualidade = (Quantidade boa) / (Quantidade total)

Regras:
- Tempo planejado = duração do turno (8h padrão)
- Tempo ciclo ideal = configurado por dispositivo (padrão da MGM: 15 min)
- Quantidade boa = total - retrabalhos (retrabalho é flag manual no registro)
- Paradas < 5 min não contam na disponibilidade (tolerância)
```

## ⚠️ NOTA DE CONFLITO (resolver na revisão)

**04-USER-FLOWS.md** (FLUXO 7) diz: modo parceiro "Não conta no cálculo de OEE por turno (conta na factory)".
**05-BUSINESS-RULES.md** (BR-TURNO-003) diz: "Conta na factory, não no turno".

São equivalentes, mas a redação diverge. **Decisão pendente do owner:** modo parceiro conta no OEE da factory ou é excluído totalmente do OEE? Recomendação: conta na factory (BR-TURNO-003 prevalece), pois a produção aconteceu e consome recursos.

*Próximo documento: `06-ACCEPTANCE-CRITERIA.md`*
