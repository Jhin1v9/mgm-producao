# 03-FRONTEND-ARCHITECTURE.md — Arquitetura Frontend

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Padrão: Composition API + `<script setup>`

```vue
<script setup lang="ts">
// 1. Imports
import { ref, computed, onMounted } from 'vue'
import { useProductionStore } from '@/stores/production'
import type { Device } from '@mgm/core'

// 2. Props / Emits
const props = defineProps<{ deviceId: string }>()
const emit = defineEmits<{ (e: 'finished', id: string): void }>()

// 3. Stores
const productionStore = useProductionStore()

// 4. Estado local
const quantity = ref(0)
const photo = ref<File | null>(null)
const submitting = ref(false)

// 5. Computed
const isValid = computed(() => quantity.value > 0 && photo.value !== null)

// 6. Métodos
async function submit() {
  if (!isValid.value) return
  submitting.value = true
  try {
    await productionStore.finish(props.deviceId, quantity.value, photo.value!)
    emit('finished', props.deviceId)
  } finally {
    submitting.value = false
  }
}

// 7. Lifecycle
onMounted(() => {
  productionStore.loadDevice(props.deviceId)
})
</script>
```

## Estrutura de pastas (apps/operator)

```
src/
├── main.ts                 # createApp, pinia, router, i18n
├── App.vue                 # root, offline badge global
├── router/
│   └── index.ts            # routes + guards (auth)
├── stores/
│   ├── auth.ts             # session, login/logout
│   ├── production.ts       # produção ativa, histórico
│   ├── sync.ts             # fila offline, status
│   └── settings.ts         # idioma, tema
├── views/                  # uma por tela (ver 02-OPERATOR-PWA)
├── components/             # específicos do Operator
│   ├── BigButton.vue
│   ├── QRScanner.vue
│   ├── OfflineBadge.vue
│   └── ProductionTimer.vue
├── composables/            # lógica reutilizável
│   ├── useOffline.ts       # navigator.onLine + eventos
│   ├── useSync.ts          # dispara sync, conta pendentes
│   └── useAuth.ts          # guard de sessão
├── db/
│   ├── schema.ts           # Dexie tables
│   ├── syncEngine.ts       # processa fila
│   └── repository.ts       # CRUD local
└── services/
    └── api.ts              # clients das Edge Functions
```

## State management (Pinia)

### Store de produção

```ts
// stores/production.ts
export const useProductionStore = defineStore('production', () => {
  // state
  const activeDevice = ref<Device | null>(null)
  const startTime = ref<Date | null>(null)
  const history = ref<ProductionRecord[]>([])

  // getters
  const elapsed = computed(() => 
    startTime.value ? Date.now() - startTime.value.getTime() : 0
  )

  // actions
  async function start(deviceId: string) {
    const device = await api.getDevice(deviceId)
    if (device.status !== 'pendente') throw new Error('Device not available')
    activeDevice.value = device
    startTime.value = new Date()
    await db.productions.add({ deviceId, startTime: new Date(), syncId: crypto.randomUUID() })
  }

  async function finish(photo: File, quantity: number) {
    // grava local primeiro (offline-first)
    await db.productions.update(activeDevice.value!.id, {
      endTime: new Date(),
      photo,
      quantity,
      synced: false
    })
    // dispara sync em background
    useSyncStore().processQueue()
  }

  return { activeDevice, startTime, history, elapsed, start, finish }
})
```

## Router guards

```ts
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) return '/login'
  if (to.path === '/login' && auth.isLoggedIn) return '/'
})
```

## Tratamento de erro global

```ts
// main.ts
app.config.errorHandler = (err, instance, info) => {
  console.error('Global error:', err)
  // logar em Sentry/Supabase (fase 2)
  // mostrar toast genérico pro usuário
}
```

*Próximo documento: `04-BACKEND-ARCHITECTURE.md`*
