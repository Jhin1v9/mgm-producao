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

// Background Sync: dispara quando rede volta
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-production') {
    e.waitUntil(syncProductionQueue())
  }
})

async function syncProductionQueue() {
  const clients = await self.clients.matchAll()
  clients.forEach(c => c.postMessage({ type: 'SYNC_NOW' }))
}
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

## Detecção de conexão

```ts
// composables/useOffline.ts
export function useOffline() {
  const online = ref(navigator.onLine)
  const pendingCount = ref(0)

  onMounted(() => {
    window.addEventListener('online', () => { online.value = true; syncNow() })
    window.addEventListener('offline', () => { online.value = false })
  })

  async function syncNow() {
    await syncEngine.processQueue()
    pendingCount.value = await db.syncQueue.count()
  }

  return { online, pendingCount, syncNow }
}
```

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
