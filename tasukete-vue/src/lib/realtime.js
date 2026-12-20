import { supabase, isSupabaseConfigured } from './supabase'

const useSupabase = isSupabaseConfigured()

// Canal global de realtime
let canalGlobal = null
const listeners = new Map()

// Iniciar conexão realtime
export function iniciarRealtime() {
  if (!useSupabase || canalGlobal) return canalGlobal

  canalGlobal = supabase.channel('tasukete-global')

  // Escutar mudanças em todas as tabelas importantes
  canalGlobal
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'producao' },
      (payload) => notificarListeners('producao', payload)
    )
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'usuarios' },
      (payload) => notificarListeners('usuarios', payload)
    )
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'chat_mensagens' },
      (payload) => notificarListeners('chat', payload)
    )
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'dispositivos' },
      (payload) => notificarListeners('dispositivos', payload)
    )
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'solicitacoes_dispositivo' },
      (payload) => notificarListeners('solicitacoes', payload)
    )
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'logs_atividade' },
      (payload) => notificarListeners('logs', payload)
    )
    .subscribe((status) => {
      console.log('[REALTIME] Status:', status)
    })

  return canalGlobal
}

// Parar realtime
export function pararRealtime() {
  if (canalGlobal) {
    supabase.removeChannel(canalGlobal)
    canalGlobal = null
    console.log('[REALTIME] Parado')
  }
}

// Registrar listener
export function onRealtime(evento, callback) {
  if (!listeners.has(evento)) {
    listeners.set(evento, [])
  }
  listeners.get(evento).push(callback)

  // Retorna função pra remover listener
  return () => {
    const cbs = listeners.get(evento) || []
    const idx = cbs.indexOf(callback)
    if (idx > -1) cbs.splice(idx, 1)
  }
}

// Notificar listeners
function notificarListeners(evento, payload) {
  const cbs = listeners.get(evento) || []
  cbs.forEach(cb => {
    try {
      cb(payload)
    } catch (e) {
      console.error('[REALTIME] Erro no listener:', e)
    }
  })
}

// Helper: atualizar store quando recebe evento
export function conectarStore(evento, store, action) {
  return onRealtime(evento, (payload) => {
    console.log('[REALTIME]', evento, payload.eventType)

    if (payload.eventType === 'INSERT') {
      store[action]?.('insert', payload.new)
    } else if (payload.eventType === 'UPDATE') {
      store[action]?.('update', payload.new)
    } else if (payload.eventType === 'DELETE') {
      store[action]?.('delete', payload.old)
    }
  })
}
