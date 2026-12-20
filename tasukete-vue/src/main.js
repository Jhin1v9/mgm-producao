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

// Iniciar conexão realtime
iniciarRealtime()


