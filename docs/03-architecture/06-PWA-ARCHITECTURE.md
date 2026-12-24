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
// Estratégia 2: Sync ao abrir/retomar o app (ESSENCIAL para iOS)
// Estratégia 3: Periodic Background Sync (otimização opcional)
//
// IMPORTANTE: iOS Safari NÃO suporta Background Sync.
// O fallback é a estratégia 2 (sync ao abrir o app).
//
// AUTENTICAÇÃO: O SW obtém o access_token do Supabase Client
// via postMessage. Nunca armazena tokens no SW.
// ═══════════════════════════════════════════════════════════

// Estratégia 1: Background Sync — dispara quando rede volta
// REQUER registo prévio: registration.sync.register('sync-production')
self.addEventListener('sync', (e) => {
  if (e.tag === 'sync-production') {
    e.waitUntil(processSyncQueueInSW())
  }
})

// Estratégia 3: Periodic Background Sync (otimização, NÃO garantida)
// minInterval é apenas o mínimo solicitado — o navegador decide quando executar
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'sync-periodic') {
    e.waitUntil(processSyncQueueInSW())
  }
})

// ═══════════════════════════════════════════════════════════
// REGISTO DE BACKGROUND SYNC — chamado pelo app quando necessário
// ═══════════════════════════════════════════════════════════

// Registra Background Sync quando há operações pendentes
async function registerBackgroundSync() {
  if (!('serviceWorker' in navigator)) return
  if (!('sync' in ServiceWorkerRegistration.prototype)) {
    console.log('[Sync] Background Sync não suportado — usando fallback')
    return
  }

  try {
    const reg = await navigator.serviceWorker.ready
    await reg.sync.register('sync-production')
    console.log('[Sync] Background Sync registrado')
  } catch (e) {
    console.log('[Sync] Falha ao registrar Background Sync:', e)
  }
}

// Registra Periodic Background Sync (otimização opcional)
// NOTA: minInterval NÃO é uma garantia — o navegador decide quando executar
async function registerPeriodicBackgroundSync() {
  if (!('serviceWorker' in navigator)) return
  if (!('periodicSync' in ServiceWorkerRegistration.prototype)) {
    console.log('[Sync] Periodic Background Sync não suportado')
    return
  }

  try {
    const status = await navigator.permissions.query({
      name: 'periodic-background-sync' as any
    })

    if (status.state === 'granted') {
      const reg = await navigator.serviceWorker.ready
      await reg.periodicSync.register('sync-periodic', {
        // minInterval: tempo MÍNIMO entre execuções, não garantia
        // O navegador pode atrasar ou não executar
        minInterval: 15 * 60 * 1000  // 15 minutos (mínimo)
      })
      console.log('[Sync] Periodic Background Sync registrado')
    }
  } catch (e) {
    console.log('[Sync] Periodic Background Sync indisponível:', e)
  }
}

// ═══════════════════════════════════════════════════════════
// PROCESSAMENTO DA FILA NO SERVICE WORKER
// ═══════════════════════════════════════════════════════════

// Processa a fila de sync diretamente no Service Worker
async function processSyncQueueInSW() {
  // 1. Obtém sessão autenticada do Supabase Client (via postMessage)
  const session = await getSessionFromClient()

  if (!session || !session.access_token) {
    console.log('[SW] Sem sessão válida — mantendo na fila, aguardando app')
    return  // Falha segura: mantém na fila, app renova depois
  }

  // 2. Abre IndexedDB com MESMO schema do Dexie
  const db = await openTasuketeDB()

  // 3. Busca operações pendentes
  const pending = await db.getAllFromIndex('syncQueue', 'createdAt')

  if (pending.length === 0) return

  // 4. Envia batch para o servidor COM autenticação
  try {
    const response = await fetch('/functions/v1/sync-batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`  // ← AUTENTICAÇÃO
      },
      body: JSON.stringify({ operations: pending.slice(0, 50) })
    })

    if (!response.ok) {
      if (response.status === 401) {
        // Token expirado — mantém na fila, app renova
        console.log('[SW] Token expirado — aguardando renovação')
        return
      }
      throw new Error(`HTTP ${response.status}`)
    }

    const { results } = await response.json()

    // 5. Processa resultados
    for (const result of results) {
      if (result.status === 'confirmed' || result.status === 'duplicate_ignored') {
        await db.deleteFrom('syncQueue', result.syncId)
      } else {
        // Incrementa retry — NUNCA remove da fila (D1)
        const op = await db.getFrom('syncQueue', result.syncId)
        if (op) {
          await db.putTo('syncQueue', {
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

// ═══════════════════════════════════════════════════════════
// OBTENÇÃO DE SESSÃO AUTENTICADA
// ═══════════════════════════════════════════════════════════

// Obtém sessão do Supabase Client via postMessage
// O SW não armazena tokens — sempre solicita do app
function getSessionFromClient(): Promise<{access_token: string} | null> {
  return new Promise((resolve) => {
    self.clients.matchAll().then(clients => {
      if (clients.length === 0) {
        resolve(null)
        return
      }

      const channel = new MessageChannel()
      channel.port1.onmessage = (e) => {
        resolve(e.data?.session || null)
      }

      // Solicita sessão ao primeiro cliente disponível
      clients[0].postMessage({ type: 'GET_SESSION' }, [channel.port2])

      // Timeout de 5s
      setTimeout(() => resolve(null), 5000)
    })
  })
}

// ═══════════════════════════════════════════════════════════
// ACESSO AO INDEXEDDB — COMPATÍVEL COM DEXIE
// ═══════════════════════════════════════════════════════════

// Abre IndexedDB com MESMO nome, versão e schema do Dexie
// NÃO assume versão fixa — lê da configuração compartilhada
const DB_NAME = 'tasukete-db'
const DB_VERSION = 1  // ← Manter sincronizado com db/schema.ts

function openTasuketeDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('DB blocked — close other tabs'))

    request.onsuccess = () => {
      const db = request.result

      // Wrapper compatível com o schema Dexie
      resolve({
        // Lê todos os registros de uma store
        getAllFromStore: (store: string) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly')
          const req = tx.objectStore(store).getAll()
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),

        // Lê usando índice (ex: 'createdAt')
        getAllFromIndex: (store: string, index: string) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly')
          const idx = tx.objectStore(store).index(index)
          const req = idx.getAll()
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),

        // Busca por chave primária
        getFrom: (store: string, key: string) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readonly')
          const req = tx.objectStore(store).get(key)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),

        // Insere ou atualiza
        putTo: (store: string, value: any) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite')
          const req = tx.objectStore(store).put(value)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        }),

        // Remove por chave primária
        deleteFrom: (store: string, key: string) => new Promise((res, rej) => {
          const tx = db.transaction(store, 'readwrite')
          const req = tx.objectStore(store).delete(key)
          req.onsuccess = () => res(req.result)
          req.onerror = () => rej(req.error)
        })
      })
    }
  })
}

// ═══════════════════════════════════════════════════════════
// REGISTO AO ATIVAR O SERVICE WORKER
// ═══════════════════════════════════════════════════════════

self.addEventListener('activate', (e) => {
  // NÃO registra Periodic Sync aqui — depende de permissão do usuário
  // O app registra quando apropriado (após login, quando online)
  e.waitUntil(self.clients.claim())
})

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
