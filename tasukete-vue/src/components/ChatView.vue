<template>
  <section class="section">
    <div class="chat-layout">
      <!-- SIDEBAR CONVERSAS -->
      <div class="card chat-sidebar" :class="{ hidden: conversaAberta }">
        <div class="chat-sidebar-header">
          <h3>Conversas</h3>
          <span v-if="totalNaoLidas > 0" class="chat-badge">{{ totalNaoLidas }}</span>
        </div>
        <div class="chat-conversas">
          <div 
            v-for="c in conversas" 
            :key="c.id"
            class="chat-conversa" 
            :class="{ active: conversaAtiva === c.id }"
            @click="abrirConversa(c.id)"
          >
            <div class="conversa-avatar">{{ c.nome.charAt(0) }}</div>
            <div class="conversa-info">
              <strong>{{ c.nome }}</strong>
              <span class="conversa-preview">{{ c.ultimaMsg || 'Sem mensagens' }}</span>
            </div>
            <div class="conversa-meta">
              <span v-if="c.hora" class="conversa-hora">{{ c.hora }}</span>
              <span v-if="c.naoLidas > 0" class="conversa-badge">{{ c.naoLidas }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ÁREA DE MENSAGENS -->
      <div class="card chat-main" :class="{ active: conversaAberta }">
        <div class="chat-header">
          <button @click="conversaAberta = false" class="chat-voltar">
            <ChevronLeft :size="20" />
          </button>
          <div class="chat-header-info">
            <h3>{{ conversaAtualNome }}</h3>
            <span v-if="digitando" class="chat-digitando">{{ digitandoNome }} está digitando...</span>
          </div>
        </div>

        <div class="chat-mensagens" ref="chatContainer">
          <div v-for="(m, i) in mensagensComData" :key="m.id">
            <div v-if="m.mostrarData" class="chat-data-sep">
              <span>{{ m.separadorData }}</span>
            </div>
            <div class="chat-msg" :class="{ own: m.remetenteId === auth.user?.id }">
              <div class="chat-avatar" v-if="m.remetenteId !== auth.user?.id">{{ m.remetenteNome?.charAt(0) }}</div>
              <div class="chat-bubble" :class="m.tipo">
                <div class="chat-bubble-header" v-if="m.remetenteId !== auth.user?.id">
                  <strong>{{ m.remetenteNome }}</strong>
                </div>
                <p v-if="m.texto">{{ m.texto }}</p>
                <img v-if="m.foto" :src="m.foto" class="chat-img" @click="ampliarFoto(m.foto)">
                <div class="chat-bubble-footer">
                  <span class="chat-hora">{{ formatarHora(m.ts) }}</span>
                  <span v-if="m.remetenteId === auth.user?.id" class="chat-status" :class="m.status" :title="getStatusTitle(m.status)">
                    <span class="status-icon">{{ getStatusIcon(m.status) }}</span>
                    <span v-if="m.lidoEm" class="status-tempo">{{ formatarHora(m.lidoEm) }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div v-if="digitando" class="chat-msg">
            <div class="chat-avatar">{{ digitandoNome?.charAt(0) }}</div>
            <div class="chat-bubble typing">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <input 
            v-model="novaMensagem" 
            @keyup.enter="enviarMensagem" 
            @input="onDigitando"
            placeholder="Digite uma mensagem..." 
            class="chat-input"
          >
          <input type="file" ref="fileInput" @change="enviarFoto" accept="image/*" style="display: none">
          <button @click="$refs.fileInput.click()" class="chat-btn-icon" title="Enviar foto">
            <Camera :size="20" />
          </button>
          <button @click="enviarMensagem" class="chat-btn-send" :disabled="!novaMensagem.trim()">
            <Send :size="20" />
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL FOTO -->
    <div v-if="fotoAmpliada" class="modal-foto" @click="fotoAmpliada = null">
      <img :src="fotoAmpliada" class="modal-foto-img">
      <button class="modal-foto-close">×</button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'
import { ChevronLeft, Camera, Send } from 'lucide-vue-next'

const auth = useAuthStore()
const chatStore = useChatStore()

const conversas = ref([
  { id: 'geral', nome: 'Geral', ultimaMsg: '', naoLidas: 0, hora: '' },
  { id: 'producao', nome: 'Produção', ultimaMsg: '', naoLidas: 0, hora: '' }
])
const conversaAtiva = ref('geral')
const conversaAberta = ref(false)
const novaMensagem = ref('')
const digitando = ref(false)
const digitandoNome = ref('')
const fotoAmpliada = ref(null)
const chatContainer = ref(null)
const fileInput = ref(null)

const chatMensagens = computed(() => chatStore.mensagensConversaAtiva || [])

const mensagensComData = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  let ultimaData = ''

  return chatMensagens.value.map(m => {
    const dataMsg = new Date(m.ts).toISOString().slice(0, 10)
    let separador = ''
    let mostrarData = false

    if (dataMsg !== ultimaData) {
      mostrarData = true
      if (dataMsg === hoje) separador = 'Hoje'
      else if (dataMsg === ontem) separador = 'Ontem'
      else separador = dataMsg.split('-').reverse().join('/')
      ultimaData = dataMsg
    }

    return { ...m, mostrarData, separadorData: separador }
  })
})

const conversaAtualNome = computed(() => 
  conversas.value.find(c => c.id === conversaAtiva.value)?.nome || 'Chat'
)

const totalNaoLidas = computed(() => 
  conversas.value.reduce((sum, c) => sum + (c.naoLidas || 0), 0)
)

const abrirConversa = (id) => {
  conversaAtiva.value = id
  conversaAberta.value = true
  const c = conversas.value.find(x => x.id === id)
  if (c) c.naoLidas = 0
}

const onDigitando = () => {
  digitando.value = true
  digitandoNome.value = 'Alguém'
  setTimeout(() => { digitando.value = false }, 2000)
}

const enviarMensagem = async () => {
  if (!novaMensagem.value.trim()) return
  await chatStore.enviarMensagem(conversaAtiva.value, novaMensagem.value, auth.user.id, auth.user.nome)
  novaMensagem.value = ''
  scrollToBottom()
}

const enviarFoto = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    chatStore.enviarMensagem(conversaAtiva.value, '', auth.user.id, auth.user.nome, ev.target.result)
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const ampliarFoto = (url) => { fotoAmpliada.value = url }

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

const getStatusIcon = (status) => {
  const icons = { 'enviado': '✓', 'entregue': '✓✓', 'lido': '✓✓' }
  return icons[status] || '✓'
}

const getStatusTitle = (status) => {
  const titles = { 'enviado': 'Enviado', 'entregue': 'Entregue', 'lido': 'Lido' }
  return titles[status] || status
}

onMounted(() => {
  scrollToBottom()
})
</script>
