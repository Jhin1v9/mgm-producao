<template>
  <div class="chat-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.back()" class="btn-voltar">←</button>
      <div class="conversa-info">
        <h2>{{ conversaAtiva?.nome || 'Chat' }}</h2>
        <p class="status">{{ usuariosOnline }} online</p>
      </div>
    </div>

    <!-- Mensagens -->
    <div class="mensagens" ref="mensagensContainer">
      <div 
        v-for="msg in mensagens" 
        :key="msg.id"
        class="mensagem"
        :class="{ 
          'minha': msg.remetenteId === auth.user?.id,
          'deles': msg.remetenteId !== auth.user?.id
        }"
      >
        <div class="mensagem-bolha">
          <p v-if="msg.remetenteId !== auth.user?.id" class="remetente">{{ msg.remetenteNome }}</p>
          <p class="texto">{{ msg.texto }}</p>
          <div class="mensagem-info">
            <span class="hora">{{ formatarHora(msg.ts) }}</span>
            <span v-if="msg.remetenteId === auth.user?.id" class="status">
              {{ msg.lido ? '✓✓' : '✓' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="input-area">
      <input 
        v-model="novaMensagem" 
        type="text" 
        placeholder="Digite uma mensagem..."
        @keyup.enter="enviar"
      >
      <button @click="enviar" class="btn-enviar" :disabled="!novaMensagem.trim()">
        ➤
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useChatStore } from '../stores/chat'

const route = useRoute()
const auth = useAuthStore()
const chat = useChatStore()

const conversaAtiva = ref(null)
const mensagens = ref([])
const novaMensagem = ref('')
const usuariosOnline = ref(3)
const mensagensContainer = ref(null)

const formatarHora = (ts) => {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const enviar = async () => {
  if (!novaMensagem.value.trim()) return

  const msg = await chat.enviarMensagem(
    conversaAtiva.value?.id || 'geral',
    novaMensagem.value,
    auth.user.id,
    auth.user.nome
  )

  mensagens.value.push(msg)
  novaMensagem.value = ''

  // Scroll pra baixo
  await nextTick()
  scrollToBottom()
}

const scrollToBottom = () => {
  if (mensagensContainer.value) {
    mensagensContainer.value.scrollTop = mensagensContainer.value.scrollHeight
  }
}

onMounted(async () => {
  // Carregar conversa
  const conversaId = route.params.id
  if (conversaId) {
    await chat.carregarMensagens(conversaId)
    mensagens.value = chat.mensagens
  }

  // Scroll inicial
  await nextTick()
  scrollToBottom()
})
</script>

<style scoped>
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #e5ddd5;
}

.header {
  background: #075e54;
  color: white;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-voltar {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
}

.conversa-info h2 {
  font-size: 16px;
}

.status {
  font-size: 12px;
  opacity: 0.8;
}

.mensagens {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mensagem {
  display: flex;
  max-width: 80%;
}

.mensagem.minha {
  align-self: flex-end;
}

.mensagem.deles {
  align-self: flex-start;
}

.mensagem-bolha {
  background: white;
  border-radius: 8px;
  padding: 8px 12px;
  box-shadow: 0 1px 1px rgba(0,0,0,0.1);
}

.mensagem.minha .mensagem-bolha {
  background: #dcf8c6;
}

.remetente {
  font-size: 12px;
  color: #075e54;
  font-weight: bold;
  margin-bottom: 4px;
}

.texto {
  font-size: 14px;
  line-height: 1.4;
}

.mensagem-info {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
}

.hora {
  font-size: 11px;
  color: #999;
}

.status {
  font-size: 11px;
  color: #34b7f1;
}

.input-area {
  background: #f0f0f0;
  padding: 8px;
  display: flex;
  gap: 8px;
}

.input-area input {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 24px;
  font-size: 15px;
}

.btn-enviar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #075e54;
  color: white;
  font-size: 18px;
  cursor: pointer;
}

.btn-enviar:disabled {
  opacity: 0.5;
}
</style>
