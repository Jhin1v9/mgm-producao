# 12-EXAMPLES.md — Exemplos de Código Prontos

> **Status:** REFERENCE
> **Última atualização:** 2026-12-21

---

## Como usar

Copie, adapte, use. Todos os exemplos seguem 04-CODING-STANDARDS.md.

---

## Vue 3: Componente completo

```vue
<!-- components/ProductionCard.vue -->
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useProductionStore } from '@/stores/production'
import type { Device } from '@mgm/core'

interface Props {
  device: Device
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  editable: true
})

const emit = defineEmits<{
  (e: 'select', device: Device): void
  (e: 'edit', device: Device): void
}>()

const productionStore = useProductionStore()
const isSelected = ref(false)

const statusColor = computed(() => {
  switch (props.device.status) {
    case 'pendente': return 'var(--color-warning)'
    case 'em_producao': return 'var(--color-primary)'
    case 'concluido': return 'var(--color-success)'
    default: return 'var(--color-text-secondary)'
  }
})

function handleClick() {
  if (!props.editable) return
  isSelected.value = !isSelected.value
  emit('select', props.device)
}
</script>

<template>
  <div 
    class="production-card"
    :class="{ 'production-card--selected': isSelected }"
    @click="handleClick"
  >
    <div class="production-card__header" :style="{ borderColor: statusColor }">
      <span class="production-card__qr">{{ device.qrCode }}</span>
      <span class="production-card__status">{{ device.status }}</span>
    </div>
    <div class="production-card__body">
      <p>{{ device.description }}</p>
    </div>
    <div v-if="editable" class="production-card__actions">
      <button @click.stop="emit('edit', device)">
        {{ $t('common.edit') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.production-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  cursor: pointer;
  transition: box-shadow var(--transition-fast);
}

.production-card:hover {
  box-shadow: var(--shadow-md);
}

.production-card--selected {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}
</style>
```

---

## Pinia: Store completo

```ts
// stores/production.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db } from '@/db/schema'
import { syncEngine } from '@/db/syncEngine'
import type { Device, ProductionRecord } from '@mgm/core'
import { productionSchema } from '@mgm/validation'

export const useProductionStore = defineStore('production', () => {
  // State
  const activeDevice = ref<Device | null>(null)
  const startTime = ref<Date | null>(null)
  const history = ref<ProductionRecord[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const elapsed = computed(() => {
    if (!startTime.value) return 0
    return Date.now() - startTime.value.getTime()
  })

  const isProducing = computed(() => activeDevice.value !== null)

  // Actions
  async function start(device: Device) {
    const syncId = crypto.randomUUID()

    try {
      // 1. Grava local (offline-first)
      await db.productions.add({
        syncId,
        deviceId: device.id,
        startTime: new Date().toISOString(),
        status: 'em_producao',
        synced: false
      })

      // 2. Enfileira para sync
      await db.syncQueue.add({
        syncId,
        type: 'production_start',
        payload: { deviceId: device.id },
        retryCount: 0,
        createdAt: Date.now()
      })

      // 3. Atualiza estado
      activeDevice.value = device
      startTime.value = new Date()

      // 4. Tenta sync
      await syncEngine.processQueue()

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erro desconhecido'
      throw err
    }
  }

  async function finish(photo: File, quantity: number) {
    if (!activeDevice.value) throw new Error('Nenhuma produção ativa')

    // Valida
    const validated = productionSchema.parse({
      deviceId: activeDevice.value.id,
      photo,
      quantity
    })

    const syncId = crypto.randomUUID()

    // Grava local + enfileira (mesmo padrão do start)
    // ...

    // Limpa estado
    activeDevice.value = null
    startTime.value = null
  }

  async function loadHistory() {
    isLoading.value = true
    try {
      history.value = await db.productions
        .orderBy('startTime')
        .reverse()
        .limit(50)
        .toArray()
    } finally {
      isLoading.value = false
    }
  }

  return {
    activeDevice, startTime, history, isLoading, error,
    elapsed, isProducing,
    start, finish, loadHistory
  }
})
```

---

## Edge Function: Template completo

```ts
// supabase/functions/register-production/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const schema = z.object({
  syncId: z.string().uuid(),
  deviceQr: z.string().regex(/^DISP-\d{4}$/),
  photo: z.string(), // base64
  quantity: z.number().int().positive(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime()
})

serve(async (req) => {
  // 1. Log estruturado
  const requestId = crypto.randomUUID()
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'info',
    service: 'register-production',
    requestId,
    operation: 'start'
  }))

  try {
    // 2. Validar input
    const body = await req.json()
    const validated = schema.parse(body)

    // 3. Criar client com service role
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // 4. Buscar device
    const { data: device, error: deviceError } = await supabase
      .from('devices')
      .select('id, factory_id, status')
      .eq('qr_code', validated.deviceQr)
      .single()

    if (deviceError || !device) {
      return new Response(
        JSON.stringify({ error: 'Device not found', code: 'NOT_FOUND' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 5. Upload da foto
    const photoPath = `${device.factory_id}/${validated.syncId}.jpg`
    const { error: uploadError } = await supabase.storage
      .from('production-photos')
      .upload(photoPath, Buffer.from(validated.photo, 'base64'), {
        contentType: 'image/jpeg'
      })

    if (uploadError) throw uploadError

    // 6. Inserir registro (idempotente)
    const { data: record, error: insertError } = await supabase
      .from('production_records')
      .insert({
        sync_id: validated.syncId,
        device_id: device.id,
        factory_id: device.factory_id,
        start_time: validated.startTime,
        end_time: validated.endTime,
        quantity: validated.quantity,
        photo_path: photoPath
      })
      .select()
      .single()

    if (insertError) {
      // Conflito de sync_id = já processado
      if (insertError.code === '23505') {
        return new Response(
          JSON.stringify({ status: 'duplicate_ignored', syncId: validated.syncId }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      throw insertError
    }

    // 7. Log sucesso
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'info',
      service: 'register-production',
      requestId,
      operation: 'success',
      syncId: validated.syncId,
      recordId: record.id
    }))

    return new Response(
      JSON.stringify({ status: 'confirmed', syncId: validated.syncId, recordId: record.id }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    // 8. Log erro
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'error',
      service: 'register-production',
      requestId,
      operation: 'error',
      error: error.message
    }))

    return new Response(
      JSON.stringify({ error: 'Internal error', code: 'INTERNAL' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
```

---

## SQL: Migration completa

```sql
-- 20261221000000_create_devices.sql
-- Cria tabela de dispositivos com RLS

BEGIN;

-- 1. Tabela
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  factory_id UUID NOT NULL REFERENCES factories(id) ON DELETE CASCADE,
  qr_code TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pendente' 
    CHECK (status IN ('pendente', 'em_producao', 'concluido', 'cancelado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Constraints
ALTER TABLE devices ADD CONSTRAINT devices_qr_factory_unique 
  UNIQUE (factory_id, qr_code);

-- 3. Índices
CREATE INDEX idx_devices_factory_status ON devices(factory_id, status);
CREATE INDEX idx_devices_created ON devices(created_at DESC);

-- 4. RLS
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY devices_factory_isolation ON devices
  FOR ALL TO authenticated
  USING (factory_id = (auth.jwt() ->> 'factory_id')::UUID)
  WITH CHECK (factory_id = (auth.jwt() ->> 'factory_id')::UUID);

-- 5. Trigger updated_at
CREATE TRIGGER trg_devices_updated
  BEFORE UPDATE ON devices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 6. Comentários
COMMENT ON TABLE devices IS 'Dispositivos/peças a serem produzidos';
COMMENT ON COLUMN devices.qr_code IS 'Código QR único por factory (formato DISP-XXXX)';

COMMIT;
```

---

## Teste: Exemplo completo

```ts
// stores/production.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProductionStore } from './production'
import { db } from '@/db/schema'

// Mock do sync engine
vi.mock('@/db/syncEngine', () => ({
  syncEngine: {
    processQueue: vi.fn().mockResolvedValue(undefined)
  }
}))

describe('useProductionStore', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    // Limpa IndexedDB de teste
    await db.productions.clear()
    await db.syncQueue.clear()
  })

  it('inicia produção gravando local e enfileirando sync', async () => {
    const store = useProductionStore()
    const device = { id: 'uuid-1', qrCode: 'DISP-0001', status: 'pendente' }

    await store.start(device)

    // Estado atualizado
    expect(store.isProducing).toBe(true)
    expect(store.activeDevice).toEqual(device)
    expect(store.startTime).toBeInstanceOf(Date)

    // Gravou no IndexedDB
    const local = await db.productions.toArray()
    expect(local).toHaveLength(1)
    expect(local[0].syncId).toBeDefined()
    expect(local[0].synced).toBe(false)

    // Enfileirou
    const queue = await db.syncQueue.toArray()
    expect(queue).toHaveLength(1)
    expect(queue[0].type).toBe('production_start')
  })

  it('finaliza produção limpando estado', async () => {
    const store = useProductionStore()
    await store.start({ id: 'uuid-1', qrCode: 'DISP-0001', status: 'pendente' })

    const photo = new File(['fake'], 'photo.jpg', { type: 'image/jpeg' })
    await store.finish(photo, 10)

    expect(store.isProducing).toBe(false)
    expect(store.activeDevice).toBeNull()
  })

  it('rejeita finalizar sem produção ativa', async () => {
    const store = useProductionStore()
    const photo = new File(['fake'], 'photo.jpg')

    await expect(store.finish(photo, 10)).rejects.toThrow('Nenhuma produção ativa')
  })
})
```
