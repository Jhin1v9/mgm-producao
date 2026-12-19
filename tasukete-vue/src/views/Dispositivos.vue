<template>
  <div class="dispositivos-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.back()" class="btn-voltar">←</button>
      <h1>Dispositivos Autorizados</h1>
    </div>

    <!-- Solicitações Pendentes -->
    <div v-if="dispositivos.solicitacoesPendentes.length > 0" class="card-solicitacoes">
      <h2>🔔 Solicitações Pendentes ({{ dispositivos.solicitacoesPendentes.length }})</h2>

      <div 
        v-for="sol in dispositivos.solicitacoesPendentes" 
        :key="sol.id"
        class="solicitacao"
      >
        <div class="sol-header">
          <DeviceIcon :tipo="sol.info.tipo" :size="32" />
          <div class="sol-info">
            <h3>{{ sol.usuarioNome }}</h3>
            <p class="sol-dispositivo">{{ sol.info.nomeAmigavel }}</p>
            <p class="sol-ip">IP: {{ sol.info.ip }}</p>
          </div>
        </div>

        <div class="sol-detalhes">
          <div class="detalhe">
            <span class="label">Dispositivo:</span>
            <span>{{ sol.info.deviceId }}</span>
          </div>
          <div class="detalhe">
            <span class="label">Navegador:</span>
            <span>{{ sol.info.userAgent?.slice(0, 50) }}...</span>
          </div>
          <div class="detalhe">
            <span class="label">Tela:</span>
            <span>{{ sol.info.screenWidth }}x{{ sol.info.screenHeight }}</span>
          </div>
          <div class="detalhe" v-if="sol.info.bateria">
            <span class="label">Bateria:</span>
            <span>{{ sol.info.bateria.nivel }}% {{ sol.info.bateria.carregando ? '⚡' : '🔋' }}</span>
          </div>
          <div class="detalhe">
            <span class="label">Horário:</span>
            <span>{{ formatarData(sol.dataHora) }}</span>
          </div>
        </div>

        <div class="sol-acoes">
          <button @click="autorizar(sol)" class="btn-autorizar">
            ✅ Autorizar
          </button>
          <button @click="trocar(sol)" class="btn-trocar">
            🔄 Trocar Permissão
          </button>
          <button @click="rejeitar(sol)" class="btn-rejeitar">
            ❌ Rejeitar
          </button>
        </div>
      </div>
    </div>

    <!-- Dispositivos Autorizados -->
    <div class="card-autorizados">
      <h2>✅ Dispositivos Autorizados ({{ dispositivos.dispositivosAutorizados.length }})</h2>

      <div 
        v-for="disp in dispositivos.dispositivosAutorizados" 
        :key="disp.deviceId"
        class="dispositivo"
      >
        <div class="disp-header">
          <DeviceIcon :tipo="disp.tipo" :size="40" />
          <div class="disp-info">
            <h3>{{ disp.nomeAmigavel }}</h3>
            <p class="disp-usuario">{{ getUsuarioNome(disp.usuarioId) }}</p>
            <p class="disp-status" :class="{ online: isOnline(disp.ultimoAcesso) }">
              {{ isOnline(disp.ultimoAcesso) ? '🟢 Online' : '⚫ Offline' }}
            </p>
          </div>
        </div>

        <div class="disp-detalhes">
          <div class="detalhe">
            <span class="label">IP:</span>
            <span>{{ disp.ip }}</span>
          </div>
          <div class="detalhe">
            <span class="label">ID:</span>
            <span class="mono">{{ disp.deviceId }}</span>
          </div>
          <div class="detalhe" v-if="disp.bateria">
            <span class="label">Bateria:</span>
            <span>{{ disp.bateria.nivel }}% {{ disp.bateria.carregando ? '⚡' : '🔋' }}</span>
          </div>
          <div class="detalhe">
            <span class="label">Último acesso:</span>
            <span>{{ formatarData(disp.ultimoAcesso) }}</span>
          </div>
          <div class="detalhe">
            <span class="label">Autorizado por:</span>
            <span>{{ disp.autorizadoPor }}</span>
          </div>
          <div class="detalhe">
            <span class="label">Data:</span>
            <span>{{ formatarData(disp.autorizadoEm) }}</span>
          </div>
        </div>

        <button @click="remover(disp.deviceId)" class="btn-remover">
          🗑️ Remover Acesso
        </button>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useDispositivosStore } from '../stores/dispositivos'
import { useAuthStore } from '../stores/auth'
import DeviceIcon from '../components/DeviceIcon.vue'

const dispositivos = useDispositivosStore()
const auth = useAuthStore()
const toast = ref('')

const usuarios = ref([])

const formatarData = (ts) => {
  if (!ts) return '-'
  return new Date(ts).toLocaleString('pt-BR')
}

const isOnline = (ultimoAcesso) => {
  if (!ultimoAcesso) return false
  return (Date.now() - ultimoAcesso) < 5 * 60 * 1000 // 5 minutos
}

const getUsuarioNome = (usuarioId) => {
  const u = usuarios.value.find(u => u.id === usuarioId)
  return u ? u.nome : 'Desconhecido'
}

const autorizar = async (solicitacao) => {
  await dispositivos.autorizarDispositivo(
    solicitacao.usuarioId,
    solicitacao.info,
    auth.user.nome
  )
  mostrarToast('Dispositivo autorizado!')
}

const trocar = async (solicitacao) => {
  if (confirm('Trocar permissão? O dispositivo antigo será removido.')) {
    await dispositivos.trocarDispositivo(
      solicitacao.usuarioId,
      solicitacao.deviceId,
      auth.user.nome
    )
    mostrarToast('Permissão trocada!')
  }
}

const rejeitar = (solicitacao) => {
  dispositivos.solicitacoesPendentes = dispositivos.solicitacoesPendentes.filter(
    s => s.id !== solicitacao.id
  )
  mostrarToast('Solicitação rejeitada')
}

const remover = async (deviceId) => {
  if (confirm('Remover acesso deste dispositivo?')) {
    await dispositivos.removerAutorizacao(deviceId)
    mostrarToast('Acesso removido!')
  }
}

const mostrarToast = (msg) => {
  toast.value = msg
  setTimeout(() => toast.value = '', 3000)
}

onMounted(async () => {
  await dispositivos.carregarDispositivos()
  await dispositivos.carregarSolicitacoes()
  usuarios.value = await auth.getUsuarios()
})
</script>

<style scoped>
.dispositivos-container {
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
  font-size: 20px;
}

/* Solicitações */
.card-solicitacoes {
  background: #fef3c7;
  border: 2px solid #f59e0b;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.card-solicitacoes h2 {
  font-size: 16px;
  margin-bottom: 16px;
  color: #92400e;
}

.solicitacao {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.sol-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.sol-info h3 {
  font-size: 16px;
}

.sol-dispositivo {
  font-size: 14px;
  color: #e87722;
  font-weight: bold;
}

.sol-ip {
  font-size: 12px;
  color: #67707e;
}

.sol-detalhes {
  background: #f9fafb;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.detalhe {
  display: flex;
  gap: 8px;
  font-size: 13px;
  padding: 4px 0;
}

.detalhe .label {
  font-weight: bold;
  color: #67707e;
  min-width: 100px;
}

.detalhe .mono {
  font-family: monospace;
  font-size: 11px;
}

.sol-acoes {
  display: flex;
  gap: 8px;
}

.sol-acoes button {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: bold;
}

.btn-autorizar {
  background: #16a34a;
  color: white;
}

.btn-trocar {
  background: #3b82f6;
  color: white;
}

.btn-rejeitar {
  background: #dc2626;
  color: white;
}

/* Autorizados */
.card-autorizados {
  background: white;
  border-radius: 12px;
  padding: 16px;
}

.card-autorizados h2 {
  font-size: 16px;
  margin-bottom: 16px;
}

.dispositivo {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  border-left: 4px solid #16a34a;
}

.disp-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.disp-info h3 {
  font-size: 18px;
}

.disp-usuario {
  font-size: 14px;
  color: #67707e;
}

.disp-status {
  font-size: 12px;
  color: #9ca3af;
}

.disp-status.online {
  color: #16a34a;
}

.disp-detalhes {
  background: white;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.btn-remover {
  width: 100%;
  padding: 12px;
  background: #fee2e2;
  color: #dc2626;
  border-radius: 8px;
  font-weight: bold;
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
