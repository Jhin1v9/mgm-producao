# 06-PWA-ARCHITECTURE.md — Arquitetura PWA

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Manifest (apps/operator/public/manifest.json)

```json
{
  "name": "Tasukete Robots — Producción",
  "short_name": "Tasukete",
  "description": "Registro de producción para soldadura robotizada FANUC",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#FFFFFF",
  "theme_color": "#2563EB",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "lang": "es"
}
```

## Service Worker (estratégia híbrida)

```js
// public/sw.js
const CACHE_NAME = 'tasukete-v1'
const ASSETS = ['/', '/index.html', '/manifest.json']

// Install: pré-cache dos assets críticos
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)))
  self.skipWaiting()
})

// Activate: limpa caches antigos
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  )
  self.clients.claim()
})

// Fetch: estratégia por tipo de recurso
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)

  // 1. API calls: Network First (sempre tenta rede, fallback cache)
  if (url.pathname.startsWith('/functions/')) {
    e.respondWith(
      fetch(e.request).catch(() => 
        new Response(JSON.stringify({ error: 'offline', code: 'OFFLINE' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        })
      )
    )
    return
  }

  // 2. Assets estáticos: Cache First
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      const clone = res.clone()
      caches.open(CACHE_NAME).then(c => c.put(e.request, clone))
      return res
    }))
  )
})

// ═══════════════════════════════════════════════════════════
// SINCRONIZAÇÃO EM BACKGROUND — 3 estratégias com fallback
// ═══════════════════════════════════════════════════════════
// 
// Estratégia 1: Background Sync API (Chrome, Edge, Android)
// Estratégia 2: Sync ao abrir/retomar o app
// Estratégia 3: Periodic Background Sync (quando suportado)
//
// IMPORTANTE: iOS Safari NÃO suporta Background Sync.
// O fallback é a estratégia 2 (sync ao abrir o app).
// ═══════════════════════════════════════════════════════════

// Estratégia 1: Background Sync — dispara quando rede volta
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-production') {
    // Processa a fila DIRETAMENTE no SW, não só avisa as abas
    e.waitUntil(processSyncQueueInSW())
  }
})

// Estratégia 3: Periodic Background Sync (quando suportado)
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'sync-periodic') {
    e.waitUntil(processSyncQueueInSW())
  }
})

// Processa a fila de sync diretamente no Service Worker
async function processSyncQueueInSW() {
  // Abre o IndexedDB diretamente (mesmo schema do app)
  const db = await openDB()
  const pending = await db.getAll('syncQueue')

  if (pending.length === 0) return

  // Envia batch para o servidor
  try {
    const response = await fetch('/functions/v1/sync-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operations: pending.slice(0, 50) })
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const { results } = await response.json()

    // Processa resultados
    for (const result of results) {
      if (result.status === 'confirmed' || result.status === 'duplicate_ignored') {
        await db.delete('syncQueue', result.syncId)
      } else {
        // Incrementa retry — NUNCA remove da fila (D1)
        const op = await db.get('syncQueue', result.syncId)
        if (op) {
          await db.put('syncQueue', {
            ...op,
            retryCount: op.retryCount + 1,
            lastError: result.error
          })
        }
      }
    }
  } catch (error) {
    // Falha de rede — mantém na fila, tenta depois
    console.log('[SW] Sync falhou, mantendo na fila:', error)
  }
}

// Abre IndexedDB diretamente no SW
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('tasukete-db', 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      resolve({
        getAll: (store) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly')
          const req = tx.objectStore(store).getAll()
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),
        get: (store, key) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly')
          const req = tx.objectStore(store).get(key)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),
        put: (store, value) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite')
          const req = tx.objectStore(store).put(value)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),
        delete: (store, key) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite')
          const req = tx.objectStore(store).delete(key)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        })
      })
    }
  })
}

// Registra Periodic Background Sync (se suportado)
async function registerPeriodicSync() {
  if (!('periodicSync' in self.registration)) return

  try {
    const status = await navigator.permissions.query({
      name: 'periodic-background-sync'
    })

    if (status.state === 'granted') {
      await self.registration.periodicSync.register('sync-periodic', {
        minInterval: 15 * 60 * 1000  // 15 minutos
      })
    }
  } catch (e) {
    // Não suportado — ignora silenciosamente
  }
}

// Registra ao ativar o SW
self.addEventListener('activate', (e) => {
  e.waitUntil(registerPeriodicSync())
})
```

## IndexedDB (Dexie.js)

```ts
// db/schema.ts
import Dexie, { Table } from 'dexie'
import type { ProductionRecord, Downtime } from '@mgm/core'

export class TasuketeDB extends Dexie {
  productions!: Table<LocalProduction, string>
  downtimes!: Table<LocalDowntime, string>
  syncQueue!: Table<SyncOperation, string>

  constructor() {
    super('tasukete-db')
    this.version(1).stores({
      // syncId é a chave primária (idempotência)
      productions: 'syncId, deviceId, operatorId, startTime, synced',
      downtimes: 'syncId, cellId, startTime, synced',
      // fila de operações pendentes
      syncQueue: 'syncId, type, createdAt'
    })
  }
}

export interface LocalProduction extends ProductionRecord {
  synced: boolean        // false = pendente
  photoBlob?: Blob       // foto armazenada localmente até sync
}

export interface SyncOperation {
  syncId: string         // UUID único da operação
  type: 'production' | 'downtime_start' | 'downtime_end'
  payload: object
  createdAt: number
  retryCount: number
}
```

## Sync Engine

```ts
// db/syncEngine.ts
export class SyncEngine {
  private db: TasuketeDB
  private isSyncing = false

  async enqueue(operation: Omit<SyncOperation, 'retryCount'>) {
    await this.db.syncQueue.add({ ...operation, retryCount: 0 })
    await this.registerBackgroundSync()
  }

  async processQueue() {
    if (this.isSyncing) return
    this.isSyncing = true

    try {
      const pending = await this.db.syncQueue.orderBy('createdAt').toArray()
      if (pending.length === 0) return

      // Batch de 50 por vez
      const batch = pending.slice(0, 50)
      const results = await api.syncBatch(batch)

      // Remove confirmados, incrementa retry dos falhos
      for (const result of results) {
        if (result.status === 'confirmed' || result.status === 'duplicate_ignored') {
          await this.db.syncQueue.delete(result.syncId)
          await this.markSynced(result.syncId)
        } else {
          await this.incrementRetry(result.syncId)
        }
      }
    } finally {
      this.isSyncing = false
    }
  }

  private async registerBackgroundSync() {
    const reg = await navigator.serviceWorker.ready
    await reg.sync.register('sync-production')
  }
}
```

## Detecção de conexão + Sync ao abrir (Estratégia 2)

```ts
// composables/useOffline.ts
export function useOffline() {
  const online = ref(navigator.onLine)
  const pendingCount = ref(0)

  onMounted(() => {
    // Estratégia 2a: Sync ao detectar que voltou a conexão
    window.addEventListener('online', () => { 
      online.value = true
      syncNow() 
    })
    window.addEventListener('offline', () => { online.value = false })

    // Estratégia 2b: Sync ao abrir/retomar o app (CRÍTICO para iOS)
    syncNow()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        syncNow()
      }
    })
  })

  async function syncNow() {
    await syncEngine.processQueue()
    pendingCount.value = await db.syncQueue.count()
  }

  return { online, pendingCount, syncNow }
}
```

## Suporte por plataforma

| Plataforma | Background Sync | Periodic Sync | Fallback |
|---|---|---|---|
| Chrome Android | ✅ | ✅ | — |
| Chrome Desktop | ✅ | ⚠️ Limitado | — |
| Safari iOS | ❌ | ❌ | **Sync ao abrir** |
| Firefox | ⚠️ Parcial | ❌ | Sync ao abrir |
| Edge | ✅ | ✅ | — |

> **iOS Safari não suporta Background Sync.** O app DEVE sincronizar ao abrir e ao retomar (visibilitychange). Isso é suficiente porque o operário abre o app várias vezes por turno.

## Instalação (Add to Home Screen)

```ts
// composables/usePWAInstall.ts
export function usePWAInstall() {
  const deferredPrompt = ref<any>(null)
  const canInstall = computed(() => deferredPrompt.value !== null)

  onMounted(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferredPrompt.value = e
    })
  })

  async function install() {
    if (!deferredPrompt.value) return
    deferredPrompt.value.prompt()
    const { outcome } = await deferredPrompt.value.userChoice
    if (outcome === 'accepted') deferredPrompt.value = null
  }

  return { canInstall, install }
}
```

*Próximo documento: `04-data-security/01-DATABASE-SCHEMA.md`*
