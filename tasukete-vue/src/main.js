import './style.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './assets/animations.css'
import './assets/melhorias.css'
import router from './router'

const app = createApp(App)
app.use(createPinia())
app.use(router)
// Iniciar realtime quando app montar
import { iniciarRealtime } from './lib/realtime'

app.mount('#app')

// Registrar service worker (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => console.log('[PWA] SW registrado:', reg.scope))
      .catch((err) => console.log('[PWA] Falha:', err))
  })
}

// Iniciar conexão realtime
iniciarRealtime()



