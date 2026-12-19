<template>
  <div class="producao-container">
    <!-- Header -->
    <div class="header">
      <div>
        <h1>{{ pecaSelecionada || 'Produção' }}</h1>
        <p class="sub">{{ robo }} / {{ mesa }} / {{ turno }}</p>
      </div>
      <button @click="logout" class="btn-logout">Sair</button>
    </div>

    <!-- Card do Parceiro -->
    <div v-if="parceiro" class="card-parceiro">
      <div class="parceiro-info">
        <img v-if="parceiro.foto" :src="parceiro.foto" class="parceiro-foto">
        <div v-else class="parceiro-avatar">{{ parceiro.nome.charAt(0) }}</div>
        <div>
          <p class="parceiro-label">Parceiro de turno</p>
          <p class="parceiro-nome">{{ parceiro.nome }}</p>
          <p class="parceiro-status" :class="parceiroStatus">{{ parceiroStatusTexto }}</p>
        </div>
      </div>
      <div class="parceiro-producao">
        <p class="producao-numero">{{ producaoParceiro }}</p>
        <p class="producao-label">peças dele</p>
      </div>
    </div>

    <!-- Meta -->
    <div class="card-meta">
      <div class="meta-info">
        <span class="meta-numero">{{ producaoHoje }} / {{ meta || '—' }}</span>
        <span class="meta-turno">{{ turno }}</span>
      </div>
      <div class="meta-barra">
        <div class="meta-progresso" :style="{ width: metaPercentual + '%' }" :class="metaClasse"></div>
      </div>
      <p class="meta-texto">{{ metaTexto }}</p>
    </div>

    <!-- Botões de Registro -->
    <div class="botoes-grid">
      <button @click="registrar('boa')" class="btn-boa btn-interactive hover-3d" :disabled="emIntervalo">
        <span class="icone">✓</span>
        <span>BOA</span>
      </button>
      <button @click="registrar('defeito')" class="btn-defeito btn-interactive hover-3d" :disabled="emIntervalo">
        <span class="icone">✗</span>
        <span>DEFEITO</span>
      </button>
      <button @click="registrar('retrabalho')" class="btn-retrabalho btn-interactive hover-3d" :disabled="emIntervalo">
        <span class="icone">↻</span>
        <span>RETRABALHO</span>
      </button>
      <button @click="registrar('parada')" class="btn-parada btn-interactive hover-3d" :disabled="emIntervalo">
        <span class="icone">⏸</span>
        <span>PARADA</span>
      </button>
      <button @click="toggleIntervalo" class="btn-intervalo btn-interactive" :class="{ ativo: emIntervalo }">
        <span class="icone">☕</span>
        <span v-if="!emIntervalo">INTERVALO</span>
        <span v-else>{{ intervaloRestante }}min restantes</span>
      </button>
    </div>

    <!-- Contadores -->
    <div class="card-contadores">
      <div class="contador">
        <span class="contador-numero" :class="{ 'count-pop': animarContador }">{{ contadores.boa }}</span>
        <span class="contador-label">Boas</span>
      </div>
      <div class="contador">
        <span class="contador-numero defeito">{{ contadores.defeito }}</span>
        <span class="contador-label">Defeitos</span>
      </div>
      <div class="contador">
        <span class="contador-numero retrabalho">{{ contadores.retrabalho }}</span>
        <span class="contador-label">Retrabalho</span>
      </div>
      <div class="contador">
        <span class="contador-numero">{{ contadores.parada }}</span>
        <span class="contador-label">Paradas</span>
      </div>
    </div>

    <!-- Botões Finais -->
    <div class="botoes-finais">
      <button @click="mostrarRelatorio" class="btn-secundario">📊 Ver Relatório</button>
      <button @click="fimDeTurno" class="btn-secundario">🏁 Fim de Turno</button>
    </div>

    <!-- Modal Selecionar Tempo Intervalo -->
    <div v-if="modalIntervalo" class="modal">
      <div class="modal-content">
        <h3>☕ Intervalo</h3>
        <p>Selecione o tempo do intervalo:</p>

        <div class="opcoes-intervalo">
          <button @click="selecionarTempoIntervalo(15)" class="opcao-intervalo">
            <span class="tempo">15</span>
            <span class="unidade">minutos</span>
          </button>
          <button @click="selecionarTempoIntervalo(20)" class="opcao-intervalo">
            <span class="tempo">20</span>
            <span class="unidade">minutos</span>
          </button>
        </div>

        <button @click="cancelarIntervalo" class="btn-cancelar-modal">Cancelar</button>
      </div>
    </div>

    <!-- Modal Confirmação Intervalo -->
    <div v-if="modalConfirmacaoIntervalo" class="modal">
      <div class="modal-content">
        <h3>Confirmar Intervalo</h3>
        <p>Deseja confirmar intervalo de <strong>{{ intervaloDuracao }} minutos</strong>?</p>

        <div class="modal-botoes-confirmacao">
          <button @click="confirmarIntervalo" class="btn-sim">SIM</button>
          <button @click="cancelarIntervalo" class="btn-nao">NÃO</button>
        </div>
      </div>
    </div>

    <!-- Modal de Registro -->
    <div v-if="modalRegistro" class="modal">
      <div class="modal-content">
        <h3>{{ tipoRegistro.toUpperCase() }}</h3>

        <!-- Foto (obrigatória para defeito/retrabalho) -->
        <div v-if="tipoRegistro !== 'boa'" class="campo">
          <label>Foto {{ tipoRegistro === 'parada' ? '(opcional)' : '*' }}</label>
          <input type="file" accept="image/*" capture="environment" @change="processarFoto">
          <img v-if="fotoPreview" :src="fotoPreview" class="foto-preview">
        </div>

        <!-- Motivo (para parada) -->
        <div v-if="tipoRegistro === 'parada'" class="campo">
          <label>Motivo *</label>
          <select v-model="motivoSelecionado">
            <option value="">Selecionar...</option>
            <option v-for="m in motivos" :key="m.id" :value="m.nome">{{ m.nome }}</option>
          </select>
        </div>

        <!-- Comentário -->
        <div class="campo">
          <label>Comentário (opcional)</label>
          <input v-model="comentario" type="text" placeholder="Observações...">
        </div>

        <!-- Botões -->
        <div class="modal-botoes">
          <button @click="modalRegistro = false" class="btn-cancelar">Cancelar</button>
          <button @click="confirmarRegistro" class="btn-confirmar" :disabled="!podeConfirmar">
            Confirmar
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

// Estado
const pecaSelecionada = ref('')
const robo = ref('MGM-1')
const mesa = ref('G1')
const turno = ref('Matutino')
const meta = ref(200)
const producaoHoje = ref(0)
const parceiro = ref(null)
const producaoParceiro = ref(0)
const parceiroStatus = ref('active')
const emIntervalo = ref(false)
const intervaloInicio = ref(null)
const intervaloDuracao = ref(0) // minutos
const intervaloRestante = ref(0)
const intervaloTimer = ref(null)
const modalIntervalo = ref(false)
const modalConfirmacaoIntervalo = ref(false)
const modalRegistro = ref(false)
const tipoRegistro = ref('')
const fotoPreview = ref(null)
const motivoSelecionado = ref('')
const comentario = ref('')
const toast = ref('')

const contadores = ref({
  boa: 0,
  defeito: 0,
  retrabalho: 0,
  parada: 0
})
const animarContador = ref(false)

const motivos = ref([
  { id: 1, nome: 'Ajuste de pontos' },
  { id: 2, nome: 'Manutenção robô' },
  { id: 3, nome: 'Falta de material' },
  { id: 4, nome: 'Limpeza' },
  { id: 5, nome: 'Fio da solda enrolou' },
  { id: 6, nome: 'Tocha desgastada' },
  { id: 7, nome: 'Outro' }
])

// Computed
const metaPercentual = computed(() => {
  if (!meta.value) return 0
  return Math.min(100, Math.round((producaoHoje.value / meta.value) * 100))
})

const metaClasse = computed(() => {
  const pct = metaPercentual.value
  if (pct >= 90) return 'verde'
  if (pct >= 60) return 'amarelo'
  return 'vermelho'
})

const metaTexto = computed(() => {
  if (!meta.value) return 'Sem meta — só produzindo'
  const pct = metaPercentual.value
  const restantes = meta.value - producaoHoje.value
  if (restantes <= 0) return 'META ATINGIDA! 🎉'
  return `${pct}% da meta (${restantes} restantes)`
})

const parceiroStatusTexto = computed(() => {
  return parceiroStatus.value === 'intervalo' ? 'EM INTERVALO' : 'PRODUZINDO'
})

const podeConfirmar = computed(() => {
  if (tipoRegistro.value === 'boa') return true
  if (tipoRegistro.value === 'parada') return !!motivoSelecionado.value
  return !!fotoPreview.value
})

// Métodos
const registrar = (tipo) => {
  if (emIntervalo.value) {
    mostrarToast('Você está em intervalo!')
    return
  }

  if (tipo === 'boa') {
    // BOA = 1 toque, sem modal
    confirmarRegistroDireto('boa')
  } else {
    tipoRegistro.value = tipo
    modalRegistro.value = true
  }
}

const confirmarRegistroDireto = (tipo) => {
  contadores.value[tipo]++
  if (tipo === 'boa') {
    producaoHoje.value++
  }
  mostrarToast(`+1 ${tipo.toUpperCase()}`)

  // Vibração
  if (navigator.vibrate) navigator.vibrate(50)
}

const processarFoto = (e) => {
  const file = e.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxSize = 1280
      const ratio = Math.min(1, maxSize / img.width)
      canvas.width = img.width * ratio
      canvas.height = img.height * ratio
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      fotoPreview.value = canvas.toDataURL('image/jpeg', 0.7)
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
}

const confirmarRegistro = () => {
  confirmarRegistroDireto(tipoRegistro.value)
  modalRegistro.value = false
  fotoPreview.value = null
  motivoSelecionado.value = ''
  comentario.value = ''
}

const toggleIntervalo = () => {
  if (!emIntervalo.value) {
    // Abrir modal de seleção de tempo
    modalIntervalo.value = true
  } else {
    // Voltar ao trabalho
    finalizarIntervalo()
  }
}

const selecionarTempoIntervalo = (minutos) => {
  intervaloDuracao.value = minutos
  modalIntervalo.value = false
  modalConfirmacaoIntervalo.value = true
}

const confirmarIntervalo = () => {
  modalConfirmacaoIntervalo.value = false
  iniciarIntervalo(intervaloDuracao.value)
}

const cancelarIntervalo = () => {
  modalIntervalo.value = false
  modalConfirmacaoIntervalo.value = false
}

const iniciarIntervalo = async (minutos) => {
  emIntervalo.value = true
  intervaloInicio.value = Date.now()
  intervaloRestante.value = minutos

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' foi pro intervalo (' + minutos + 'min)', {
    userId: auth.user?.id,
    duracao: minutos,
    inicio: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('intervalo')

  // Iniciar timer
  intervaloTimer.value = setInterval(() => {
    intervaloRestante.value--
    if (intervaloRestante.value <= 0) {
      finalizarIntervaloAutomatico()
    }
  }, 60000) // 1 minuto

  mostrarToast('Intervalo de ' + minutos + 'min iniciado!')
}

const finalizarIntervalo = async () => {
  clearInterval(intervaloTimer.value)

  const duracaoReal = Math.round((Date.now() - intervaloInicio.value) / 60000)

  emIntervalo.value = false
  intervaloInicio.value = null
  intervaloRestante.value = 0

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' voltou do intervalo (' + duracaoReal + 'min)', {
    userId: auth.user?.id,
    duracao: duracaoReal,
    fim: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('ativo')

  mostrarToast('Voltou ao trabalho!')
}

const finalizarIntervaloAutomatico = async () => {
  clearInterval(intervaloTimer.value)

  emIntervalo.value = false
  intervaloInicio.value = null
  intervaloRestante.value = 0

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' intervalo automático finalizado', {
    userId: auth.user?.id,
    fim: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('ativo')

  mostrarToast('Intervalo finalizado automaticamente!')
}

const atualizarStatusTurno = async (status) => {
  // Implementar atualização no Supabase/IndexedDB
  console.log('Status turno:', status)
}

const registrarLog = async (tipo, descricao, dados) => {
  // Implementar registro de log
  console.log('Log:', tipo, descricao)
}

const mostrarRelatorio = () => {
  mostrarToast('Relatório em breve...')
}

const fimDeTurno = () => {
  if (confirm('Confirmar fim de turno?')) {
    mostrarToast('Turno encerrado!')
    // Implementar lógica de fim de turno
  }
}

const mostrarToast = (msg) => {
  toast.value = msg
  setTimeout(() => toast.value = '', 3000)
}

const logout = () => {
  auth.logout()
  router.push('/login')
}

onMounted(() => {
  // Carregar dados do turno
  console.log('Producao montada')
})
</script>

<style scoped>
.producao-container {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 16px;
  padding-bottom: 32px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header h1 {
  font-size: 24px;
}

.sub {
  color: #67707e;
  font-size: 13px;
  margin-top: 4px;
}

.btn-logout {
  padding: 10px 16px;
  background: #dc2626;
  color: white;
  border-radius: 8px;
}

/* Card Parceiro */
.card-parceiro {
  background: white;
  border-left: 4px solid #e87722;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.parceiro-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.parceiro-foto, .parceiro-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.parceiro-avatar {
  background: #e87722;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
}

.parceiro-label {
  font-size: 11px;
  color: #67707e;
  text-transform: uppercase;
}

.parceiro-nome {
  font-weight: bold;
  font-size: 16px;
}

.parceiro-status {
  font-size: 12px;
  color: #16a34a;
}

.parceiro-status.intervalo {
  color: #3b82f6;
}

.parceiro-producao {
  text-align: right;
}

.producao-numero {
  font-size: 28px;
  font-weight: bold;
  color: #e87722;
}

.producao-label {
  font-size: 12px;
  color: #67707e;
}

/* Meta */
.card-meta {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.meta-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.meta-numero {
  font-size: 28px;
  font-weight: bold;
}

.meta-turno {
  color: #67707e;
  font-size: 13px;
}

.meta-barra {
  height: 12px;
  background: #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
}

.meta-progresso {
  height: 100%;
  transition: width 0.3s;
}

.meta-progresso.verde { background: #16a34a; }
.meta-progresso.amarelo { background: #d97706; }
.meta-progresso.vermelho { background: #dc2626; }

.meta-texto {
  margin-top: 8px;
  font-size: 13px;
  color: #67707e;
}

/* Botões */
.botoes-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.botoes-grid button {
  padding: 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.botoes-grid button:disabled {
  opacity: 0.5;
}

.icone {
  font-size: 24px;
}

.btn-boa { background: #16a34a; }
.btn-defeito { background: #dc2626; }
.btn-retrabalho { background: #d97706; }
.btn-parada { background: #4b5563; }
.btn-intervalo { 
  background: #3b82f6; 
  grid-column: span 2;
}
.btn-intervalo.ativo { background: #1d4ed8; }

/* Contadores */
.card-contadores {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-around;
}

.contador {
  text-align: center;
}

.contador-numero {
  font-size: 24px;
  font-weight: bold;
  display: block;
}

.contador-numero.defeito { color: #dc2626; }
.contador-numero.retrabalho { color: #d97706; }

.contador-label {
  font-size: 12px;
  color: #67707e;
}

/* Botões Finais */
.botoes-finais {
  display: flex;
  gap: 12px;
}

.btn-secundario {
  flex: 1;
  padding: 16px;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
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
  margin-bottom: 16px;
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

.campo input, .campo select {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 16px;
}

.foto-preview {
  width: 100%;
  max-height: 200px;
  object-fit: cover;
  border-radius: 8px;
  margin-top: 8px;
}

.modal-botoes {
  display: flex;
  gap: 12px;
}

.btn-cancelar {
  flex: 1;
  padding: 14px;
  background: #e5e7eb;
  border-radius: 8px;
}

.btn-confirmar {
  flex: 2;
  padding: 14px;
  background: #16a34a;
  color: white;
  border-radius: 8px;
}

.btn-confirmar:disabled {
  opacity: 0.5;
}

/* Modal Intervalo */
.opcoes-intervalo {
  display: flex;
  gap: 16px;
  margin: 20px 0;
}

.opcao-intervalo {
  flex: 1;
  padding: 24px;
  background: #f5f6f8;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.opcao-intervalo:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.opcao-intervalo .tempo {
  font-size: 36px;
  font-weight: bold;
  color: #3b82f6;
}

.opcao-intervalo .unidade {
  font-size: 14px;
  color: #67707e;
}

.btn-cancelar-modal {
  width: 100%;
  padding: 14px;
  background: #e5e7eb;
  border-radius: 10px;
  font-weight: bold;
}

.modal-botoes-confirmacao {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.btn-sim, .btn-nao {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  font-size: 18px;
  font-weight: bold;
}

.btn-sim {
  background: #16a34a;
  color: white;
}

.btn-nao {
  background: #dc2626;
  color: white;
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
