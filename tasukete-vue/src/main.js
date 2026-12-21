import './assets/animations.css'
import './assets/melhorias.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// BUILD_TIMESTAMP: 1797856099
console.log('BUILD_TIMESTAMP: 1797856099')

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

app.mount('#app')

// Iniciar realtime após mount
iniciarRealtime()
