# 02-OBSERVABILITY-LOGGING.md — Observabilidade e Logs

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Princípios

1. **Custo zero:** usar logs nativos do Supabase + Vercel (free tier)
2. **Logs estruturados:** JSON sempre, nunca texto solto
3. **PII zero:** nunca logar PIN, token, foto, dados pessoais
4. **Debuggável:** toda operação de sync tem trace completo

---

## Estrutura de log padrão

```json
{
  "timestamp": "2026-12-21T10:30:00.000Z",
  "level": "info|warn|error",
  "service": "operator|admin|edge-function-name",
  "factory_id": "uuid",
  "operation": "production_start|sync_batch|login",
  "sync_id": "uuid (se aplicável)",
  "duration_ms": 150,
  "result": "success|error|conflict",
  "error_code": "VALIDATION_ERROR (se erro)",
  "metadata": {}
}
```

## Edge Functions logging

```ts
// supabase/functions/_shared/logger.ts
export function log(level: string, service: string, data: object) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service,
    ...data
  }
  console.log(JSON.stringify(entry))
}

// Uso nas functions
import { log } from '../_shared/logger.ts'

log('info', 'register-production', {
  factory_id: factoryId,
  operation: 'production_start',
  sync_id: syncId,
  operator_id: operatorId,
  device_id: deviceId
})
```

## Logs críticos por operação

| Operação | Log obrigatório |
|---|---|
| login-operator | matrícula, sucesso/falha, device_fingerprint, IP |
| register-production | sync_id, device_id, operator_id, tempo de processamento |
| sync-batch | nº de operações, resultados (confirmed/duplicate/error), tempo total |
| calculate-oee | factory_id, período, tempo de cálculo |

## Métricas de negócio (Supabase)

```sql
-- View: produção do dia (para dashboard rápido)
CREATE VIEW v_today_production AS
SELECT 
  factory_id,
  COUNT(*) AS records,
  SUM(quantity) AS total_qty,
  COUNT(DISTINCT operator_id) AS active_operators
FROM production_records
WHERE start_time::date = CURRENT_DATE
  AND end_time IS NOT NULL
GROUP BY factory_id;

-- View: fila de sync pendente (monitoramento)
CREATE VIEW v_pending_sync AS
SELECT 
  factory_id,
  COUNT(*) AS pending_count,
  MAX(created_at) AS oldest_pending
FROM production_records
WHERE needs_review = true
GROUP BY factory_id;
```

## Alertas (fase 2 — custo zero via Supabase + email)

| Condição | Threshold | Ação |
|---|---|---|
| Sync pendente > 50 | 1 hora | Email pro owner |
| Parada ativa > 30min | Imediato | Realtime no Admin |
| Erro de Edge Function | 5 erros em 5min | Email pro dev |
| OEE do dia < 50% | Fim do turno | Email pro owner |

## Debugging de sync

```ts
// No Admin, página de diagnóstico (fase 2):
async function debugSync(syncId: string) {
  // 1. Verifica se chegou no servidor
  const { data: server } = await supabase
    .from('production_records')
    .select('*')
    .eq('sync_id', syncId)
    .single()

  // 2. Verifica se está na fila local (de outro device? outro operário?)
  // 3. Verifica logs da Edge Function
  const { data: logs } = await supabase
    .from('edge_function_logs')  -- se Supabase tiver, senão via dashboard
    .select('*')
    .eq('sync_id', syncId)

  return { server, logs }
}
```

## Performance monitoring

```ts
// Middleware de timing nas Edge Functions
export async function withTiming(fn: Function, operation: string) {
  const start = performance.now()
  try {
    const result = await fn()
    log('info', 'performance', {
      operation,
      duration_ms: Math.round(performance.now() - start),
      result: 'success'
    })
    return result
  } catch (error) {
    log('error', 'performance', {
      operation,
      duration_ms: Math.round(performance.now() - start),
      result: 'error',
      error: error.message
    })
    throw error
  }
}
```

## Retenção de logs

| Tipo | Retenção | Onde |
|---|---|---|
| Edge Function logs | 7 dias | Supabase dashboard |
| Access logs (banco) | 6 meses | Tabela `access_logs` |
| Error tracking | 30 dias | Supabase logs |
| Métricas agregadas | Permanente | Views materializadas |

*Próximo documento: `03-REALTIME-ARCHITECTURE.md`*
