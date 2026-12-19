<template>
  <div class="pedidos-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.back()" class="btn-voltar">←</button>
      <h1>Pedidos e Tarefas</h1>
      <button v-if="auth.isAdmin" @click="mostrarCriar = true" class="btn-novo">
        + Novo
      </button>
    </div>

    <!-- Prioridade de Hoje -->
    <div v-if="pedidosStore.prioridadeHoje" class="card-prioridade">
      <div class="prioridade-header">
        <span class="prioridade-badge">🔥 PRIORIDADE</span>
        <span class="prioridade-nivel">{{ pedidosStore.prioridadeHoje.prioridade }}</span>
      </div>
      <h2>{{ pedidosStore.prioridadeHoje.titulo }}</h2>
      <p v-if="pedidosStore.prioridadeHoje.descricao">{{ pedidosStore.prioridadeHoje.descricao }}</p>
      <button 
        v-if="!pedidosStore.usuarioConfirmou(pedidosStore.prioridadeHoje.id, auth.user?.id)"
        @click="confirmar(pedidosStore.prioridadeHoje.id)"
        class="btn-okay"
      >
        ✓ OKAY, ENTENDI
      </button>
      <div v-else class="confirmado">
        ✓ Você confirmou às {{ formatarHora(getConfirmacao(pedidosStore.prioridadeHoje.id)?.confirmadoEm) }}
      </div>
    </div>

    <!-- Lista de Pedidos -->
    <div class="lista-pedidos">
      <div 
        v-for="pedido in pedidosStore.pedidosPorPrioridade" 
        :key="pedido.id"
        class="card-pedido"
        :class="[pedido.prioridade, { confirmado: pedidosStore.usuarioConfirmou(pedido.id, auth.user?.id) }]"
      >
        <div class="pedido-header">
          <span class="pedido-tipo">{{ pedido.tipo }}</span>
          <span class="pedido-prioridade" :class="pedido.prioridade">
            {{ pedido.prioridade }}
          </span>
        </div>

        <h3>{{ pedido.titulo }}</h3>
        <p v-if="pedido.descricao" class="pedido-descricao">{{ pedido.descricao }}</p>

        <div class="pedido-info">
          <span>Por: {{ pedido.criadoPorNome }}</span>
          <span>{{ formatarData(pedido.criadoEm) }}</span>
        </div>

        <div class="pedido-acoes">
          <div class="confirmacoes">
            {{ pedidosStore.contarConfirmacoes(pedido.id) }} confirmaram
          </div>

          <button 
            v-if="!pedidosStore.usuarioConfirmou(pedido.id, auth.user?.id)"
            @click="confirmar(pedido.id)"
            class="btn-confirmar"
          >
            OKAY
          </button>
          <span v-else class="confirmado-check">✓</span>

          <button 
            v-if="auth.isAdmin"
            @click="concluir(pedido.id)"
            class="btn-concluir"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Criar Pedido -->
    <div v-if="mostrarCriar" class="modal">
      <div class="modal-content">
        <h3>Novo Pedido</h3>

        <div class="campo">
          <label>Título *</label>
          <input v-model="novoPedido.titulo" type="text" placeholder="Ex: Produzir ALSINA hoje">
        </div>

        <div class="campo">
          <label>Descrição</label>
          <textarea v-model="novoPedido.descricao" placeholder="Detalhes..."></textarea>
        </div>

        <div class="campo-row">
          <div class="campo">
            <label>Prioridade</label>
            <select v-model="novoPedido.prioridade">
              <option value="alta">🔥 Alta</option>
              <option value="media">⚡ Média</option>
              <option value="baixa">💤 Baixa</option>
            </select>
          </div>

          <div class="campo">
            <label>Tipo</label>
            <select v-model="novoPedido.tipo">
              <option value="tarefa">Tarefa</option>
              <option value="prioridade">Prioridade</option>
              <option value="aviso">Aviso</option>
              <option value="pedido">Pedido</option>
            </select>
          </div>
        </div>

        <div class="modal-botoes">
          <button @click="mostrarCriar = false" class="btn-cancelar">Cancelar</button>
          <button @click="criarPedido" class="btn-criar" :disabled="!novoPedido.titulo">
            Criar
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { usePedidosStore } from '../stores/pedidos'

const auth = useAuthStore()
const pedidosStore = usePedidosStore()

const mostrarCriar = ref(false)
const toast = ref('')

const novoPedido = ref({
  titulo: '',
  descricao: '',
  prioridade: 'media',
  tipo: 'tarefa'
})

const formatarHora = (ts) => {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const formatarData = (ts) => {
  return new Date(ts).toLocaleDateString('pt-BR')
}

const getConfirmacao = (pedidoId) => {
  const pedido = pedidosStore.pedidos.find(p => p.id === pedidoId)
  if (!pedido) return null
  return pedido.confirmacoes.find(c => c.usuarioId === auth.user?.id)
}

const confirmar = async (pedidoId) => {
  const ok = await pedidosStore.confirmarPedido(pedidoId, auth.user.id, auth.user.nome)
  if (ok) {
    mostrarToast('Confirmado! ✅')
  } else {
    mostrarToast('Você já confirmou')
  }
}

const concluir = async (pedidoId) => {
  if (confirm('Concluir este pedido?')) {
    await pedidosStore.concluirPedido(pedidoId, auth.user.id)
    mostrarToast('Pedido concluído!')
  }
}

const criarPedido = async () => {
  await pedidosStore.criarPedido({
    ...novoPedido.value,
    criadoPor: auth.user.id,
    criadoPorNome: auth.user.nome
  })

  mostrarCriar.value = false
  novoPedido.value = { titulo: '', descricao: '', prioridade: 'media', tipo: 'tarefa' }
  mostrarToast('Pedido criado!')
}

const mostrarToast = (msg) => {
  toast.value = msg
  setTimeout(() => toast.value = '', 3000)
}

onMounted(async () => {
  await pedidosStore.carregarPedidos(auth.user?.id)
})
</script>

<style scoped>
.pedidos-container {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 16px;
}

.header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.btn-voltar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: white;
  border: 1px solid #e5e7eb;
  font-size: 18px;
}

.header h1 {
  flex: 1;
  font-size: 20px;
}

.btn-novo {
  padding: 10px 16px;
  background: #e87722;
  color: white;
  border-radius: 8px;
}

/* Card Prioridade */
.card-prioridade {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border: 2px solid #f59e0b;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.prioridade-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.prioridade-badge {
  font-weight: bold;
  color: #92400e;
}

.prioridade-nivel {
  text-transform: uppercase;
  font-size: 12px;
  font-weight: bold;
  color: #dc2626;
}

.card-prioridade h2 {
  font-size: 20px;
  margin-bottom: 8px;
}

.card-prioridade p {
  color: #78350f;
  margin-bottom: 16px;
}

.btn-okay {
  width: 100%;
  padding: 14px;
  background: #16a34a;
  color: white;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
}

.confirmado {
  text-align: center;
  color: #16a34a;
  font-weight: bold;
  padding: 12px;
}

/* Lista de Pedidos */
.lista-pedidos {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-pedido {
  background: white;
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid #e5e7eb;
}

.card-pedido.alta {
  border-left-color: #dc2626;
}

.card-pedido.media {
  border-left-color: #f59e0b;
}

.card-pedido.baixa {
  border-left-color: #3b82f6;
}

.card-pedido.confirmado {
  opacity: 0.7;
}

.pedido-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.pedido-tipo {
  font-size: 12px;
  color: #67707e;
  text-transform: uppercase;
}

.pedido-prioridade {
  font-size: 11px;
  font-weight: bold;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 10px;
}

.pedido-prioridade.alta {
  background: #fee2e2;
  color: #dc2626;
}

.pedido-prioridade.media {
  background: #fef3c7;
  color: #d97706;
}

.pedido-prioridade.baixa {
  background: #dbeafe;
  color: #3b82f6;
}

.card-pedido h3 {
  font-size: 16px;
  margin-bottom: 4px;
}

.pedido-descricao {
  font-size: 14px;
  color: #67707e;
  margin-bottom: 12px;
}

.pedido-info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 12px;
}

.pedido-acoes {
  display: flex;
  align-items: center;
  gap: 12px;
}

.confirmacoes {
  flex: 1;
  font-size: 13px;
  color: #67707e;
}

.btn-confirmar {
  padding: 8px 16px;
  background: #e87722;
  color: white;
  border-radius: 8px;
}

.confirmado-check {
  color: #16a34a;
  font-size: 20px;
}

.btn-concluir {
  padding: 8px 12px;
  background: #e5e7eb;
  border-radius: 8px;
  font-size: 12px;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content h3 {
  margin-bottom: 20px;
}

.campo {
  margin-bottom: 16px;
}

.campo label {
  display: block;
  font-size: 12px;
  color: #67707e;
  margin-bottom: 6px;
  text-transform: uppercase;
}

.campo input, .campo select, .campo textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 15px;
}

.campo textarea {
  min-height: 80px;
  resize: vertical;
}

.campo-row {
  display: flex;
  gap: 12px;
}

.campo-row .campo {
  flex: 1;
}

.modal-botoes {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.btn-cancelar {
  flex: 1;
  padding: 14px;
  background: #e5e7eb;
  border-radius: 10px;
}

.btn-criar {
  flex: 2;
  padding: 14px;
  background: #e87722;
  color: white;
  border-radius: 10px;
}

.btn-criar:disabled {
  opacity: 0.5;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #1c2330;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: bold;
  z-index: 999;
}
</style>
