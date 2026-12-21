import { BUILD_ID } from './build-id.js'
console.log('BUILD_ID:', BUILD_ID)
import './style.css'
import './assets/animations.css'
import './assets/melhorias.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// BUILD_TIMESTAMP: 1797861938
console.log('BUILD_TIMESTAMP: 1797861938')

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Registrar service worker (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => console.log('[PWA] SW registrado:', reg.scope))
      .catch((err) => console.log('[PWA] Falha:', err))
  })
}

// Iniciar conexão realtime
import { iniciarRealtime } from './lib/realtime'

// ===== ERROR HANDLER GLOBAL — loga erros de render no Supabase =====
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

const logErro = (tipo, mensagem, extra = {}) => {
  try {
    fetch(`${SUPABASE_URL}/rest/v1/logs_atividade`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
        user_id: 'sistema',
        user_nome: 'ERROR_HANDLER',
        acao: 'runtime_error',
        detalhe: tipo + ': ' + mensagem.slice(0, 400),
        categoria: 'sistema',
        ts: Date.now(),
        dia: new Date().toISOString().slice(0, 10)
      })
    }).catch(() => {})
  } catch (e) {}
}

app.config.errorHandler = (err, vm, info) => {
  logErro('vue_error', err.message + ' | ' + info + ' | ' + (vm?.$options?.name || vm?.$?.type?.__name || 'unknown'))
  console.error('[VUE ERROR]', err, info)
}

window.addEventListener('error', (e) => {
  logErro('window_error', e.message + ' @ ' + (e.filename || '') + ':' + (e.lineno || ''))
})

window.addEventListener('unhandledrejection', (e) => {
  logErro('unhandled_rejection', String(e.reason?.message || e.reason).slice(0, 300))
})

app.mount('#app')

// Iniciar realtime após mount
iniciarRealtime()
