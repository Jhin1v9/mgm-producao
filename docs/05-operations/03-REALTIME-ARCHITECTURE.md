# 03-REALTIME-ARCHITECTURE.md — Arquitetura Realtime

> **Status:** DRAFT
> **Última atualização:** 2026-12-21

---

## Tecnologia

Supabase Realtime (websocket) com `postgres_changes` — toda INSERT/UPDATE/DELETE no Postgres dispara evento para subscribers.

## Canais por funcionalidade

### Admin: Dashboard ao vivo

```ts
// stores/dashboard.ts (Admin)
export function useRealtimeDashboard() {
  const production = ref<ProductionRecord[]>([])
  const activeDowntimes = ref<Downtime[]>([])

  onMounted(() => {
    const channel = supabase
      .channel('dashboard')
      // Novas produções
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'production_records',
        filter: `factory_id=eq.${currentFactoryId}`
      }, payload => {
        production.value.unshift(payload.new)
        // Atualiza métricas locais
        recalcOEE()
      })
      // Produções finalizadas
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'production_records',
        filter: `factory_id=eq.${currentFactoryId}`
      }, payload => {
        if (payload.new.end_time) {
          updateRecord(payload.new)
          recalcOEE()
        }
      })
      // Paradas
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'downtimes',
        filter: `factory_id=eq.${currentFactoryId}`
      }, payload => {
        if (payload.eventType === 'INSERT') {
          activeDowntimes.value.push(payload.new)
          checkAlert(payload.new)
        } else if (payload.eventType === 'UPDATE' && payload.new.end_time) {
          removeDowntime(payload.new.id)
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          connectionStatus.value = 'connected'
        } else if (status === 'CLOSED') {
          connectionStatus.value = 'disconnected'
          // Reconnect automático
          setTimeout(() => useRealtimeDashboard(), 5000)
        }
      })
  })

  return { production, activeDowntimes, connectionStatus }
}
```

## Latência esperada

| Evento | Latência alvo | Realista |
|---|---|---|
| INSERT production → Admin vê | < 1s | 200-800ms |
| UPDATE downtime → Admin vê | < 1s | 200-800ms |
| Foto disponível (signed URL) | < 2s | 1-3s |

## Escalabilidade

Supabase Free tier:
- 200 concurrent connections
- 100k messages/day

**Estimativa MGM:** 10 operários + 2 admins = 12 conexões constantes. Mensagens: ~500 produções/dia × 3 eventos = 1.5k mensagens/dia. **Muito abaixo do limite.**

## Otimizações

### 1. Filtro server-side

Sempre usar `filter` no canal — nunca receber tudo e filtrar no client:

```ts
// ✅ Certo: só recebe da factory certa
.filter(`factory_id=eq.${factoryId}`)

// ❌ Errado: recebe tudo, filtra no client (lento, caro)
```

### 2. Batch de updates

Se 10 operários finalizam produção ao mesmo tempo (fim de turno), o Admin recebe 10 eventos. Throttle na UI:

```ts
import { throttle } from 'lodash-es'

const recalcOEE = throttle(() => {
  // recalcula OEE
}, 1000)  // máximo 1x por segundo
```

### 3. Disconnect handling

```ts
// Quando reconecta, re-sync do estado atual
supabase.channel('dashboard').subscribe((status) => {
  if (status === 'SUBSCRIBED') {
    // Re-carrega dados completos (garante que não perdeu nada)
    loadFullDashboard()
  }
})
```

## Realtime no Operator

O Operator **não** usa Realtime para produção (ele é a fonte). Mas usa para:
- Verificar se device ainda está disponível (evita conflito)
- Receber mensagens do Admin (fase 2: "Produção pausada", etc.)

```ts
// Operator: verifica status do device em tempo real
supabase
  .channel(`device:${deviceId}`)
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'devices',
    filter: `id=eq.${deviceId}`
  }, payload => {
    if (payload.new.status === 'em_producao' && !isMine(payload.new)) {
      // Outro operário pegou o device!
      showConflictWarning()
    }
  })
  .subscribe()
```

## Segurança

Realtime respeita RLS — usuário só recebe eventos de rows que ele tem permissão de SELECT. Testar:

```ts
// Teste: operário da factory A não deve receber eventos da factory B
const channel = supabase.channel('test')
let received = false
channel.on('postgres_changes', {
  event: 'INSERT',
  schema: 'public',
  table: 'production_records'
}, () => { received = true })

// Inserir registro na factory B (de outro usuário)
// Verificar: received === false ✅
```

*Próximo documento: `04-INDUSTRIAL-INTEGRATIONS.md`*
