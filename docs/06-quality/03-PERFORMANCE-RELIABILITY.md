# 03-PERFORMANCE-RELIABILITY.md — Performance e Confiabilidade

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Metas de performance

| Métrica | Alvo | Medição |
|---|---|---|
| Login (Operator) | < 3s | Performance API do navegador |
| Registro de produção | < 30s (do scan ao confirmar) | Timestamp no client |
| Dashboard load (Admin) | < 2s | LCP (Largest Contentful Paint) |
| Atualização Realtime | < 5s do evento ao pixel | diff timestamp server → render |
| Sync offline (50 registros) | < 10s | Edge Function duration |
| Bundle inicial (Operator) | < 300KB gzip | `vite build` output |

---

## Otimizações Operator (mobile)

### 1. Code splitting por rota

```ts
// router/index.ts
const routes = [
  {
    path: '/scanner',
    component: () => import('../views/ScannerView.vue')  // lazy
  },
  {
    path: '/history',
    component: () => import('../views/HistoryView.vue')
  }
]
```

### 2. Compressão de foto no client

```ts
// Antes de enviar, sempre comprime
async function compressPhoto(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1280 / Math.max(img.width, img.height))
  canvas.width = img.width * scale
  canvas.height = img.height * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.8))
}
// Reduz de ~4MB para ~300KB
```

### 3. IndexedDB otimizado

```ts
// Batch reads/writes
await db.transaction('rw', db.productions, db.syncQueue, async () => {
  await db.productions.bulkAdd(records)
  await db.syncQueue.bulkAdd(operations)
})
```

### 4. Service Worker precache mínimo

```js
// sw.js — só o essencial pro app shell
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/index-[hash].js',
  '/assets/index-[hash].css'
]
// Não precachear views lazy — elas têm cache próprio
```

## Otimizações Admin (desktop)

### 1. Virtual scroll em tabelas

```vue
<script setup>
import { useVirtualList } from '@vueuse/core'

const { list, containerProps, wrapperProps } = useVirtualList(
  computed(() => productionRecords.value),
  { itemHeight: 36 }
)
</script>

<template>
  <div v-bind="containerProps" style="height: 600px; overflow-y: auto;">
    <div v-bind="wrapperProps">
      <div v-for="{ data, index } in list" :key="index" style="height: 36px;">
        {{ data.device_id }} — {{ data.quantity }}
      </div>
    </div>
  </div>
</template>
```

### 2. Debounce em filtros

```ts
const filter = ref('')
const debouncedFilter = refDebounced(filter, 300)  // 300ms

watch(debouncedFilter, () => {
  loadData()
})
```

### 3. Gráficos com canvas (não SVG) para >1000 pontos

```ts
// Chart.js ou uPlot para séries temporais grandes
import uPlot from 'uplot'

const chart = new uPlot({
  width: 800,
  height: 400,
  series: [{}, { label: 'OEE' }]
}, data, document.getElementById('chart'))
```

## Confiabilidade

### Uptime

| Componente | Alvo | Como medir |
|---|---|---|
| Supabase | 99.9% | Status page |
| Vercel | 99.9% | Status page |
| App (client) | N/A — offline-first | N/A |

### Degradation graceful

| Falha | Comportamento |
|---|---|
| Realtime cai | Admin mostra banner "Conexão perdida", polling a cada 30s |
| Edge Function lenta | Client timeout 10s, retry 1x, mostra erro |
| IndexedDB cheio (raro) | Alerta operário, pede pra finalizar produções antigas |
| Foto falha | Registra sem foto, flag `needs_review` |

### Health checks

```ts
// Edge Function: health
export async function health() {
  const dbCheck = await supabase.from('factories').select('id').limit(1)

  return jsonResponse({
    status: dbCheck.error ? 'degraded' : 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
}
```

## Monitoramento de performance (campo)

```ts
// Enviar métricas reais dos dispositivos dos operários (anônimas)
if ('sendBeacon' in navigator) {
  const metrics = {
    loginTime: performance.getEntriesByName('login')[0]?.duration,
    productionTime: performance.getEntriesByName('production')[0]?.duration,
    deviceMemory: (navigator as any).deviceMemory,  // GB aproximado
    connection: (navigator as any).connection?.effectiveType  // '4g', '3g'...
  }

  navigator.sendBeacon('/analytics', JSON.stringify(metrics))
}
```

*Próximo documento: `04-ROADMAP.md`*
