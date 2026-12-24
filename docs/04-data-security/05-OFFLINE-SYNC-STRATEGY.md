# 05-OFFLINE-SYNC-STRATEGY.md — Estratégia de Sincronização Offline

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Princípio fundamental

**O celular do operário é a fonte da verdade até o sync confirmar.** O app nunca bloqueia o operário por falta de rede. Toda operação é:
1. Gravada no IndexedDB imediatamente (UI atualiza na hora)
2. Enfileirada na sync_queue
3. Enviada ao servidor quando possível (background)

## Arquitetura do sync

```
┌─────────────────────────────────────────┐
│           OPERATOR PWA                   │
│                                          │
│  ┌──────────┐    ┌──────────────┐      │
│  │  UI      │◄───│  IndexedDB   │      │
│  │  (Vue)   │    │              │      │
│  └────┬─────┘    │  productions │      │
│       │          │  downtimes   │      │
│       ▼          │  sync_queue  │      │
│  ┌──────────┐    └──────┬───────┘      │
│  │  Store   │           │              │
│  │  (Pinia) │───────────┘              │
│  └────┬─────┘                          │
│       │ enqueue(operation)              │
│       ▼                                │
│  ┌──────────┐                          │
│  │  Sync    │  ◄── service worker      │
│  │  Engine  │      'sync' event        │
│  └────┬─────┘                          │
└───────┼────────────────────────────────┘
        │ POST /sync-batch (quando online)
        ▼
┌─────────────────────────────────────────┐
│         SUPABASE EDGE                    │
│                                          │
│  ┌──────────────┐    ┌──────────────┐  │
│  │ sync-batch   │───▶│  PostgreSQL   │  │
│  │ (valida +    │    │               │  │
│  │  idempotente)│    │  UNIQUE(sync_id)│ │
│  └──────────────┘    └──────────────┘  │
└─────────────────────────────────────────┘
```

## sync_id — a chave da idempotência

Todo registro offline gera um UUID v4 único no client:

```ts
// Ao iniciar produção
const syncId = crypto.randomUUID()
await db.productions.add({ syncId, deviceId, startTime: new Date(), ... })
await db.syncQueue.add({ syncId, type: 'production', payload: {...}, retryCount: 0 })
```

**No servidor:**

```sql
-- Constraint única garante idempotência
CREATE UNIQUE INDEX idx_production_sync ON production_records(sync_id);

-- Edge Function: INSERT ... ON CONFLICT DO NOTHING
INSERT INTO production_records (sync_id, device_id, ...)
VALUES (..., ..., ...)
ON CONFLICT (sync_id) DO NOTHING
RETURNING id, sync_id, 'confirmed' AS status;
```

**Resposta ao client:**

```json
{
  "results": [
    { "syncId": "uuid-1", "status": "confirmed", "recordId": "server-uuid" },
    { "syncId": "uuid-2", "status": "duplicate_ignored" }
  ]
}
```

## Fluxo detalhado

### 1. Operação offline

```ts
// stores/production.ts
async function startProduction(deviceQr: string) {
  const syncId = crypto.randomUUID()

  // 1. Grava local (instantâneo)
  const localRecord = {
    syncId,
    deviceQr,
    startTime: new Date().toISOString(),
    status: 'em_producao',
    synced: false
  }
  await db.productions.add(localRecord)

  // 2. Enfileira
  await db.syncQueue.add({
    syncId,
    type: 'production_start',
    payload: localRecord,
    retryCount: 0,
    createdAt: Date.now()
  })

  // 3. UI atualiza (badge "pendente")
  pendingCount.value = await db.syncQueue.count()

  // 4. Tenta sync (se online, vai na hora; se offline, fica pra depois)
  await syncEngine.processQueue()
}
```

### 2. Processamento da fila

```ts
// db/syncEngine.ts
async function processQueue() {
  if (!navigator.onLine) return
  if (this.isSyncing) return  // evita corrida

  this.isSyncing = true
  try {
    // Pega até 50 operações mais antigas
    const batch = await db.syncQueue
      .orderBy('createdAt')
      .limit(50)
      .toArray()

    if (batch.length === 0) return

    // Envia pro servidor
    const response = await fetch('/functions/v1/sync-batch', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${anonKey}` },
      body: JSON.stringify({ operations: batch })
    })

    const { results } = await response.json()

    // Processa resultados
    for (const result of results) {
      if (result.status === 'confirmed') {
        // Remove da fila, marca como synced
        await db.syncQueue.delete(result.syncId)
        await db.productions
          .where('syncId')
          .equals(result.syncId)
          .modify({ synced: true, serverId: result.recordId })
      } else if (result.status === 'duplicate_ignored') {
        // Já existe no servidor — só limpa local
        await db.syncQueue.delete(result.syncId)
        await db.productions
          .where('syncId')
          .equals(result.syncId)
          .modify({ synced: true })
      } else {
        // Erro — incrementa retry, se > 5 marca pra revisão manual
        await this.handleRetry(result.syncId, result.error)
      }
    }
  } finally {
    this.isSyncing = false
  }
}
```

### 3. Retry com exponential backoff

```ts
async function handleRetry(syncId: string, error: string) {
  const op = await db.syncQueue.get(syncId)
  if (!op) return

  const newRetryCount = op.retryCount + 1

  if (newRetryCount > 5) {
    // POLÍTICA OBRIGATÓRIA (D1): NUNCA remover da fila
    // Manter na fila + alertar operador + marcar pra revisão
    await db.productions
      .where('syncId')
      .equals(syncId)
      .modify({ 
        needsReview: true, 
        reviewReason: `Sync failed after 5 retries: ${error}`,
        syncAlerted: true  -- flag pra não alertar duplicado
      })

    // Mantém na fila — NÃO remove
    await db.syncQueue.update(syncId, { 
      retryCount: newRetryCount,
      lastError: error,
      alertSent: true 
    })

    // Alerta o operador (notificação local)
    await notifyOperator(`Problema de sincronização — ${error}. O registro foi salvo e será enviado depois.`)
  } else {
    // Agenda retry com backoff exponencial
    const delayMs = Math.min(1000 * 2 ** newRetryCount, 60000) // max 1 min
    await db.syncQueue.update(syncId, { retryCount: newRetryCount })
    setTimeout(() => this.processQueue(), delayMs)
  }
}
```

## Estratégia de resolução de conflitos

### Last-Write-Wins (padrão)

Para a maioria dos casos (registro de produção), o último registro válido vence:

```ts
// Se dois operários escanearem o mesmo device offline:
// 1. Primeiro sync chega → grava
// 2. Segundo sync chega → detecta conflito (device já em_producao)
// 3. Edge Function marca AMBOS como needs_review
```

### Conflitos que exigem revisão manual

| Conflito | Detecção | Resolução |
|---|---|---|
| Mesmo device, 2 operários | UNIQUE violation em (device_id, end_time IS NULL) | Ambos `needs_review`, Admin decide |
| Turno inválido | shift_id não bate com work_date | Rejeita com erro específico |
| Quantidade impossível | quantity > capacity_per_shift | Aceita mas flag `needs_review` |
| Timestamp no futuro | start_time > now() + 5min | Corrige para now(), flag |

## Background Sync API

```ts
// Registra sync pro browser
async function registerBackgroundSync() {
  if (!('serviceWorker' in navigator)) return
  if (!('sync' in ServiceWorkerRegistration.prototype)) {
    // Fallback: poll a cada 30s quando online
    setInterval(() => processQueue(), 30000)
    return
  }

  const reg = await navigator.serviceWorker.ready
  await reg.sync.register('sync-production')
}

// No service worker (sw.js):
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-production') {
    event.waitUntil(
      // Avisa todas as abas abertas pra processarem a fila
      self.clients.matchAll().then(clients => {
        clients.forEach(c => c.postMessage({ type: 'PROCESS_SYNC_QUEUE' }))
      })
    )
  }
})
```

## Monitoramento do sync

### Métricas locais

```ts
// Composable useSyncStatus
export function useSyncStatus() {
  const pending = ref(0)
  const lastSync = ref<Date | null>(null)
  const syncing = ref(false)

  async function refresh() {
    pending.value = await db.syncQueue.count()
    const last = await db.syncQueue.orderBy('createdAt').last()
    lastSync.value = last ? new Date(last.createdAt) : null
  }

  // Atualiza a cada 5s
  onMounted(() => setInterval(refresh, 5000))

  return { pending, lastSync, syncing }
}
```

### Métricas no Admin

```sql
-- Registros pendentes de revisão (sync falhou ou conflito)
SELECT COUNT(*) FROM production_records 
WHERE needs_review = true AND factory_id = auth.user_factory();

-- Tempo médio de sync (criado local vs created_at no server)
SELECT AVG(EXTRACT(EPOCH FROM (created_at - start_time))) AS avg_sync_delay
FROM production_records
WHERE created_at::date = CURRENT_DATE;
```

*Próximo documento: `06-OFFLINE-FAILURE-SCENARIOS.md`*
