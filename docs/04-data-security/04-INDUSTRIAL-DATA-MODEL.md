# 04-INDUSTRIAL-DATA-MODEL.md — Modelo de Dados Industrial

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Contexto industrial

Dados de chão de fábrica têm características especiais que o modelo deve respeitar:

| Característica | Impacto no modelo |
|---|---|
| **Volume:** ~100-500 registros/dia por factory | Índices em (factory_id, start_time) |
| **Velocidade:** escrita em rajadas (fim de turno) | Batch insert via sync-batch |
| **Imutabilidade:** registro de produção não se apaga | Soft delete / correção por contra-registro |
| **Auditabilidade:** fiscal pode pedir histórico | Nunca DELETE, sempre flag |
| **Offline:** dados nascem no celular | sync_id obrigatório, created_at local + server |

## Entidades centrais e seus ciclos de vida

### Device (dispositivo/peça)

```
pendente → em_produção → concluído
    ↓         ↓            ↓
  (novo)  (operário     (foto + qty
           iniciou)      registradas)
```

**Regra:** um device `em_produção` só pode ser finalizado pelo MESMO operário que iniciou (BR-PROD-001). Se outro operário escanear, sistema pergunta: "Continuar produção de {nome}?" → flag `needs_review`.

### ProductionRecord

**Imutável após confirmação.** Correções são feitas por:
1. `needs_review = true` + novo registro de correção
2. Ou anulação (quantity = 0 com flag `cancelled`)

```sql
-- Nunca: UPDATE production_records SET quantity = 5 WHERE id = ...;
-- Sempre:
UPDATE production_records 
SET needs_review = true, 
    review_reason = 'Quantidade incorreta — verificar com operário' 
WHERE id = ...;
```

### Downtime (parada)

```
ativa (end_time IS NULL) → finalizada
```

**Parada ativa > 4h:** sistema auto-finaliza com `needs_review = true` (BR-PROD-004).

## Tipos de dados específicos

### Tempo

| Campo | Tipo | Notas |
|---|---|---|
| start_time | TIMESTAMPTZ | Hora local do servidor (UTC) |
| end_time | TIMESTAMPTZ | Calculado no server, nunca confiar no client |
| duration_sec | INT GENERATED | Sempre calculado, nunca enviado pelo client |

**Fuso:** factory tem `timezone`. Exibição converte para o fuso da factory. Armazenamento sempre UTC.

### Foto

| Aspecto | Decisão |
|---|---|
| Formato | JPEG (compressão 80%) |
| Tamanho máx | 5MB (validação no client) |
| Resolução | 1280x720 suficiente (foto de referência, não qualidade) |
| Storage path | `{factory_id}/{yyyy-mm}/{device_id}/{sync_id}.jpg` |
| Retenção | 90 dias ativo, depois arquivamento cold (fase 2) |

### Quantidade

| Aspecto | Decisão |
|---|---|
| Tipo | INT (peças inteiras) |
| Mínimo | 1 (BR-PROD-005) |
| Máximo | capacity_per_shift da célula |

## Estados e flags

### production_records.flags

| Flag | Quando | Ação do Admin |
|---|---|---|
| `is_partner` | Modo parceiro | Visualizar separado |
| `needs_review` | Conflito, timeout, suspeita | Aprovar/rejeitar |
| `reviewed_by/At` | Após revisão | Auditoria |

### devices.status

| Status | Significado | Transição permitida |
|---|---|---|
| pendente | Aguardando produção | → em_produção |
| em_produção | Em andamento | → concluído, → pendente (cancelar) |
| concluído | Finalizado | (terminal) |
| cancelado | Descartado | (terminal) |

## Métricas derivadas (materialized views)

```sql
-- Produção por hora (para gráficos)
CREATE MATERIALIZED VIEW mv_hourly_production AS
SELECT 
  factory_id,
  date_trunc('hour', start_time) AS hour,
  cell_id,
  COUNT(*) AS records,
  SUM(quantity) AS total_qty,
  SUM(EXTRACT(EPOCH FROM (end_time - start_time))) AS total_time_sec
FROM production_records
WHERE end_time IS NOT NULL
GROUP BY factory_id, date_trunc('hour', start_time), cell_id;

-- Refresh a cada 5 min (ou por trigger)
CREATE OR REPLACE FUNCTION refresh_hourly_production()
RETURNS void AS $$
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_hourly_production;
$$ LANGUAGE sql;

-- Agendar via pg_cron (extensão Supabase)
SELECT cron.schedule('refresh-hourly', '*/5 * * * *', 'SELECT refresh_hourly_production()');
```

## Retenção e arquivamento

| Dados | Retenção ativa | Arquivamento |
|---|---|---|
| production_records | 12 meses | Parquet em cold storage (fase 2) |
| photos | 90 dias | Compressão + cold storage |
| access_logs | 6 meses | Anonimização |
| downtimes | 24 meses | (dados pequenos, manter) |

*Próximo documento: `05-OFFLINE-SYNC-STRATEGY.md`*
