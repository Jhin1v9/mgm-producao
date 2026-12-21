<template>
  <div class="operario-app">
    <!-- HEADER -->
    <header class="op-header">
      <div class="op-user">
        <div class="op-avatar">{{ auth.user?.nome?.charAt(0) }}</div>
        <div>
          <strong>{{ auth.user?.nome }}</strong>
          <span>{{ turnoAtual }}</span>
        </div>
      </div>
      <div class="op-header-actions">
        <button 
          v-if="auth.user?.role === 'admin' || auth.user?.role === 'owner'"
          @click="irProAdmin" 
          class="op-btn-admin"
          title="Voltar pro modo admin"
        >
          <Shield :size="18" />
          <span>Admin</span>
        </button>
        <button @click="logout" class="op-logout"><LogOut :size="20" /></button>
      </div>
    </header>

    <!-- MODO PARCEIRO -->
    <div v-if="modoParceiro" class="op-parceiro-banner">
      <Users :size="16" />
      <span>Modo Parceiro — {{ parceiroNome }}</span>
    </div>

    <!-- META DO DIA -->
    <div class="op-meta-card">
      <div class="op-meta-info">
        <span class="op-meta-label">{{ modoParceiro ? 'Meta da dupla' : 'Meta do dia' }}</span>
        <strong class="op-meta-value">{{ modoParceiro ? producaoHojeCompartilhada : producaoHoje }}/{{ modoParceiro ? metaCompartilhada : metaDia }}</strong>
      </div>
      <div class="op-meta-bar">
        <div class="op-meta-fill" :style="{ width: Math.min(100, ((modoParceiro ? producaoHojeCompartilhada : producaoHoje) / (modoParceiro ? metaCompartilhada : metaDia)) * 100) + '%' }"></div>
      </div>
    </div>

    <!-- CONTADORES -->
    <div class="op-contadores" v-if="!modoParceiro">
      <div class="op-contador boa">
        <span class="op-num">{{ contadores.boa }}</span>
        <span class="op-label">Boas</span>
      </div>
      <div class="op-contador defeito">
        <span class="op-num">{{ contadores.defeito }}</span>
        <span class="op-label">Defeitos</span>
      </div>
      <div class="op-contador retrabalho">
        <span class="op-num">{{ contadores.retrabalho }}</span>
        <span class="op-label">Retrabalho</span>
      </div>
    </div>

    <!-- CONTADORES COMPARTILHADOS (MODO PARCEIRO) -->
    <div class="op-contadores-compartilhados" v-else>
      <div class="op-contador-comp boa">
        <div class="op-comp-header">
          <span class="op-comp-total">{{ contadoresCompartilhados.boa }}</span>
          <span class="op-comp-label">Total Boas</span>
        </div>
        <div class="op-comp-split">
          <span>Eu: {{ contadoresCompartilhados.meus.boa }}</span>
          <span>{{ parceiroNome }}: {{ contadoresCompartilhados.parceiro.boa }}</span>
        </div>
      </div>
      <div class="op-contador-comp defeito">
        <div class="op-comp-header">
          <span class="op-comp-total">{{ contadoresCompartilhados.defeito }}</span>
          <span class="op-comp-label">Total Defeitos</span>
        </div>
        <div class="op-comp-split">
          <span>Eu: {{ contadoresCompartilhados.meus.defeito }}</span>
          <span>{{ parceiroNome }}: {{ contadoresCompartilhados.parceiro.defeito }}</span>
        </div>
      </div>
      <div class="op-contador-comp retrabalho">
        <div class="op-comp-header">
          <span class="op-comp-total">{{ contadoresCompartilhados.retrabalho }}</span>
          <span class="op-comp-label">Total Retrabalho</span>
        </div>
        <div class="op-comp-split">
          <span>Eu: {{ contadoresCompartilhados.meus.retrabalho }}</span>
          <span>{{ parceiroNome }}: {{ contadoresCompartilhados.parceiro.retrabalho }}</span>
        </div>
      </div>
    </div>

    <!-- BOTÕES GRANDES -->
    <div class="op-botoes">
      <button @click="registrar('boa')" class="op-btn boa" :disabled="registrando">
        <Check :size="48" />
        <span>BOA</span>
      </button>
      <button @click="registrar('defeito')" class="op-btn defeito" :disabled="registrando">
        <X :size="48" />
        <span>DEFEITO</span>
      </button>
      <button @click="registrar('retrabalho')" class="op-btn retrabalho" :disabled="registrando">
        <RotateCcw :size="48" />
        <span>RETRABALHO</span>
      </button>
    </div>

    <!-- FOTO -->
    <div class="op-foto-section">
      <button @click="tirarFoto" class="op-btn-foto" :class="{ 'has-photo': fotoPeca }">
        <Camera :size="24" />
        <span>{{ fotoPeca ? 'Foto anexada' : 'Foto da peça' }}</span>
      </button>
      <input type="file" ref="fileInput" @change="processarFoto" accept="image/*" capture="environment" style="display: none">
      <img v-if="fotoPeca" :src="fotoPeca" class="op-foto-preview" @click="fotoPeca = null" title="Clique para remover">
    </div>

    <!-- PARADA -->
    <button @click="abrirModalParada" class="op-btn-parada">
      <Pause :size="20" />
      <span>Registrar Parada</span>
    </button>

    <!-- HISTÓRICO DO DIA -->
    <div class="op-historico">
      <div class="op-historico-header">
        <h3>Meu histórico hoje</h3>
        <button @click="verHistoricoCompleto" class="op-link">Ver todos</button>
      </div>
      <div class="op-historico-lista">
        <div v-if="meusRegistrosHoje.length === 0" class="op-empty">
          Nenhum registro ainda
        </div>
        <div v-for="r in meusRegistrosHoje.slice(0, 5)" :key="r.id" class="op-registro" :class="r.tipo">
          <span class="op-reg-tipo">{{ r.tipo }}</span>
          <span class="op-reg-peca">{{ r.peca_nome || '—' }}</span>
          <span class="op-reg-hora">{{ formatarHora(r.ts) }}</span>
        </div>
      </div>
    </div>

    <!-- MODAL PARADA -->
    <div v-if="modalParada" class="op-modal-overlay" @click="modalParada = false">
      <div class="op-modal" @click.stop>
        <h3>Registrar Parada</h3>
        <p>Motivo da parada:</p>
        <select v-model="motivoParada">
          <option value="">Selecione...</option>
          <option value="fio_enrolando">Fio enrolando</option>
          <option value="falta_material">Falta de material</option>
          <option value="ajuste_programa">Ajuste de programa</option>
          <option value="manutencao">Manutenção</option>
          <option value="limpeza">Limpeza</option>
          <option value="outro">Outro</option>
        </select>
        <textarea v-if="motivoParada === 'outro'" v-model="motivoParadaOutro" placeholder="Descreva o motivo..." rows="2"></textarea>
        <div class="op-modal-acoes">
          <button @click="modalParada = false" class="op-btn-cancelar">Cancelar</button>
          <button @click="confirmarParada" class="op-btn-confirmar">Confirmar</button>
        </div>
      </div>
    </div>

    <!-- TOAST -->
    <div v-if="toast.mostrar" class="op-toast" :class="toast.tipo">
      {{ toast.mensagem }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useProducaoStore } from '../stores/producao'
import { useTurnosStore } from '../stores/turnos'
import { LogOut, Check, X, RotateCcw, Camera, Pause, Users, Shield } from 'lucide-vue-next'

const router = useRouter()
const auth = useAuthStore()
const producaoStore = useProducaoStore()
const turnosStore = useTurnosStore()

const registrando = ref(false)
const fotoPeca = ref(null)
const fileInput = ref(null)
const modalParada = ref(false)
const motivoParada = ref('')
const motivoParadaOutro = ref('')
const fileInput = ref(null)

const toast = ref({ mostrar: false, mensagem: '', tipo: '' })

// MODO PARCEIRO
const modoParceiro = ref(false)
const parceiroNome = ref('')

const metaDia = ref(100)

const turnoAtual = computed(() => {
  const h = new Date().getHours()
  if (h >= 6 && h < 14) return 'Turno 6h-14h'
  if (h >= 14 && h < 22) return 'Turno 14h-22h'
  return 'Fora de turno'
})

const producaoHoje = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  return producaoStore.registros?.filter(r => r.dia === hoje && r.tipo === 'boa').length || 0
})

const contadores = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = producaoStore.registros?.filter(r => r.dia === hoje) || []
  return {
    boa: regs.filter(r => r.tipo === 'boa').length,
    defeito: regs.filter(r => r.tipo === 'defeito').length,
    retrabalho: regs.filter(r => r.tipo === 'retrabalho').length
  }
})

const meusRegistrosHoje = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  return producaoStore.registros?.filter(r => r.dia === hoje && r.user_id === auth.user?.id) || []
})

const mostrarToast = (msg, tipo = 'sucesso') => {
  toast.value = { mostrar: true, mensagem: msg, tipo }
  setTimeout(() => { toast.value.mostrar = false }, 2000)
}

// ===== OPTIMISTIC UI =====
// Registro instantâneo — atualiza UI primeiro, sincroniza depois
const registrar = async (tipo) => {
  if (registrando.value) return

  // 1. ATUALIZA UI IMEDIATAMENTE (optimistic)
  const registroOtimista = {
    id: 'temp_' + Date.now(),
    tipo,
    peca_nome: pecaSelecionada.value || 'Peça atual',
    user_id: auth.user.id,
    user_nome: auth.user.nome,
    robo: roboSelecionado.value,
    mesa: mesaSelecionada.value,
    foto: fotoPeca.value,
    dia: new Date().toISOString().slice(0, 10),
    ts: Date.now(),
    _pending: true // marca como pendente
  }

  // Adiciona na lista local na hora
  producaoStore.registros.unshift(registroOtimista)

  // Feedback visual instantâneo
  mostrarFeedback(tipo)

  // 2. ENVIA PRO SERVIDOR EM BACKGROUND
  try {
    const registroReal = await producaoStore.registrarProducao(
      tipo,
      pecaSelecionada.value || 'Peça atual',
      auth.user.id,
      auth.user.nome,
      roboSelecionado.value,
      mesaSelecionada.value,
      '',
      fotoPeca.value
    )

    // Limpa foto após registrar
    fotoPeca.value = null

    // Substitui o registro temporário pelo real
    const idx = producaoStore.registros.findIndex(r => r.id === registroOtimista.id)
    if (idx > -1) {
      producaoStore.registros[idx] = registroReal
    }

  } catch (e) {
    // 3. SE FALHAR, REVERTE E AVISA
    const idx = producaoStore.registros.findIndex(r => r.id === registroOtimista.id)
    if (idx > -1) {
      producaoStore.registros.splice(idx, 1)
    }
    mostrarToast('<X :size="48" /> Falha ao registrar — verifique a conexão', 'erro')
    console.error('[REGISTRO] Falhou:', e)
  }
}

// Feedback visual rápido (sem toast, animação no botão)
const mostrarFeedback = (tipo) => {
  // Animação no contador
  const contador = document.querySelector(`.op-contador.${tipo} .op-num`)
  if (contador) {
    contador.classList.add('bounce')
    setTimeout(() => contador.classList.remove('bounce'), 300)
  }

  // Som sutil (opcional)
  // playClickSound()
}

// Estado de peça/robo/mesa selecionados
const pecaSelecionada = ref('')
const roboSelecionado = ref('MGM-1')
const mesaSelecionada = ref('M1')

const tirarFoto = () => {
  fileInput.value?.click()
}

const processarFoto = (e) => {
  const file = e.target.files[0]
  if (!file) return

  // Comprimir imagem antes de salvar
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxWidth = 800
      const scale = maxWidth / img.width
      canvas.width = maxWidth
      canvas.height = img.height * scale

      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      fotoPeca.value = canvas.toDataURL('image/jpeg', 0.7)
      mostrarToast('Foto anexada!')
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const abrirModalParada = () => {
  modalParada.value = true
  motivoParada.value = ''
  motivoParadaOutro.value = ''
}

const confirmarParada = async () => {
  const motivo = motivoParada.value === 'outro' ? motivoParadaOutro.value : motivoParada.value
  if (!motivo) return

  await producaoStore.registrarProducao(
    'parada',
    '',
    auth.user.id,
    auth.user.nome,
    'MGM-1',
    'M1',
    motivo
  )
  modalParada.value = false
  mostrarToast('Parada registrada')
}

const verHistoricoCompleto = () => {
  // TODO: navegar pra tela de histórico completo
  mostrarToast('Em desenvolvimento')
}

const formatarHora = (ts) => {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const irProAdmin = () => {
  router.push('/workspace')
}

const logout = () => {
  auth.logout()
  router.push('/login')
}

// ===== MODO PARCEIRO =====
const parceiroId = ref(null)

// Contadores compartilhados (eu + parceiro)
const contadoresCompartilhados = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const meus = producaoStore.registros?.filter(r => r.dia === hoje && r.user_id === auth.user?.id) || []
  const deles = producaoStore.registros?.filter(r => r.dia === hoje && r.user_id === parceiroId.value) || []

  const todos = [...meus, ...deles]
  return {
    boa: todos.filter(r => r.tipo === 'boa').length,
    defeito: todos.filter(r => r.tipo === 'defeito').length,
    retrabalho: todos.filter(r => r.tipo === 'retrabalho').length,
    meus: {
      boa: meus.filter(r => r.tipo === 'boa').length,
      defeito: meus.filter(r => r.tipo === 'defeito').length,
      retrabalho: meus.filter(r => r.tipo === 'retrabalho').length
    },
    parceiro: {
      boa: deles.filter(r => r.tipo === 'boa').length,
      defeito: deles.filter(r => r.tipo === 'defeito').length,
      retrabalho: deles.filter(r => r.tipo === 'retrabalho').length
    }
  }
})

// Meta compartilhada (soma dos dois)
const metaCompartilhada = computed(() => {
  return metaDia.value * 2
})

const producaoHojeCompartilhada = computed(() => {
  return contadoresCompartilhados.value.boa
})

// Verificar parceiro no turno
const verificarParceiro = async () => {
  const ativos = turnosStore.usuariosAtivos || []
  if (ativos.length > 1) {
    const parceiro = ativos.find(u => u.id !== auth.user?.id)
    if (parceiro) {
      modoParceiro.value = true
      parceiroNome.value = parceiro.nome
      parceiroId.value = parceiro.id
      return parceiro
    }
  }
  modoParceiro.value = false
  parceiroNome.value = ''
  parceiroId.value = null
  return null
}

// ===== REALTIME (substitui polling) =====
import { onRealtime } from '../lib/realtime'

let removerRealtimeListener = null

onMounted(async () => {
  await producaoStore.carregarTodosRegistros()
  await verificarParceiro()

  // Escutar registros de produção em tempo real
  removerRealtimeListener = onRealtime('producao', (payload) => {
    if (payload.eventType === 'INSERT') {
      const novoReg = payload.new
      // Só adiciona se não for meu próprio registro (já adicionei optimistic)
      if (novoReg.user_id !== auth.user?.id) {
        if (!producaoStore.registros.find(r => r.id === novoReg.id)) {
          producaoStore.registros.unshift(novoReg)
          // Feedback visual se for do parceiro
          if (modoParceiro.value && novoReg.user_id === parceiroId.value) {
            mostrarToast(`${parceiroNome.value}: +1 ${novoReg.tipo}`)
          }
        }
      }
    }
  })
})

// Limpar listener ao desmontar
import { onUnmounted } from 'vue'
onUnmounted(() => {
  if (removerRealtimeListener) removerRealtimeListener()
})
</script>

<style scoped>
.operario-app {
  min-height: 100vh;
  background: var(--bg);
  padding: 16px;
  padding-bottom: 32px;
}

/* HEADER */
.op-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.op-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.op-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--orange);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
}

.op-user strong {
  display: block;
  font-size: 16px;
}

.op-user span {
  font-size: 12px;
  color: var(--mut);
}

.op-logout {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--mut);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* PARCEIRO */
.op-parceiro-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #dbeafe;
  color: var(--blue);
  border-radius: 10px;
  margin-bottom: 16px;
  font-size: 13px;
  font-weight: 600;
}

/* META */
.op-meta-card {
  background: var(--card);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 16px;
}

.op-meta-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.op-meta-label {
  font-size: 14px;
  color: var(--mut);
}

.op-meta-value {
  font-size: 24px;
  color: var(--orange);
}

.op-meta-bar {
  height: 8px;
  background: var(--bg);
  border-radius: 4px;
  overflow: hidden;
}

.op-meta-fill {
  height: 100%;
  background: var(--orange);
  border-radius: 4px;
  transition: width 0.3s;
}

/* CONTADORES */
.op-contadores {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.op-contador {
  background: var(--card);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
}

.op-contador.boa .op-num { color: var(--green); }
.op-contador.defeito .op-num { color: var(--red); }
.op-contador.retrabalho .op-num { color: var(--yellow); }

.op-num {
  display: block;
  font-size: 32px;
  font-weight: 700;
}

.op-label {
  font-size: 12px;
  color: var(--mut);
}

/* BOTÕES GRANDES */
.op-botoes {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.op-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  border-radius: 16px;
  border: none;
  font-size: 20px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.1s;
  color: white;
}

.op-btn:active {
  transform: scale(0.98);
}

.op-btn:disabled {
  opacity: 0.6;
}

.op-btn.boa { background: var(--green); }
.op-btn.defeito { background: var(--red); }
.op-btn.retrabalho { background: var(--yellow); }

/* FOTO E PARADA */
.op-btn-foto, .op-btn-parada {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 12px;
}

/* HISTÓRICO */
.op-historico {
  background: var(--card);
  border-radius: 16px;
  padding: 16px;
}

.op-historico-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.op-historico-header h3 {
  margin: 0;
  font-size: 15px;
}

.op-link {
  background: none;
  border: none;
  color: var(--orange);
  font-size: 13px;
  cursor: pointer;
}

.op-historico-lista {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.op-empty {
  text-align: center;
  color: var(--mut);
  padding: 20px;
  font-size: 14px;
}

.op-registro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: var(--bg);
  border-radius: 8px;
  font-size: 13px;
}

.op-registro.boa { border-left: 3px solid var(--green); }
.op-registro.defeito { border-left: 3px solid var(--red); }
.op-registro.retrabalho { border-left: 3px solid var(--yellow); }
.op-registro.parada { border-left: 3px solid var(--mut); }

.op-reg-tipo {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
}

.op-reg-peca {
  flex: 1;
  margin: 0 12px;
  color: var(--mut);
}

.op-reg-hora {
  color: var(--mut);
  font-size: 12px;
}

/* MODAL */
.op-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  z-index: 200;
  display: flex;
  align-items: flex-end;
}

.op-modal {
  width: 100%;
  background: var(--card);
  border-radius: 20px 20px 0 0;
  padding: 24px;
}

.op-modal h3 {
  margin: 0 0 12px;
}

.op-modal p {
  margin: 0 0 12px;
  color: var(--mut);
}

.op-modal select, .op-modal textarea {
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 15px;
  margin-bottom: 12px;
}

.op-modal-acoes {
  display: flex;
  gap: 12px;
}

.op-modal-acoes button {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.op-btn-cancelar {
  background: var(--bg);
  color: var(--txt);
  border: 1px solid var(--border) !important;
}

.op-btn-confirmar {
  background: var(--orange);
  color: white;
}

/* TOAST */
.op-toast {
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 28px;
  border-radius: 28px;
  font-size: 15px;
  font-weight: 600;
  color: white;
  z-index: 300;
  animation: toastIn 0.3s, toastOut 0.3s 1.7s;
}

.op-toast.sucesso { background: var(--green); }
.op-toast.erro { background: var(--red); }

@keyframes toastIn {
  from { opacity: 0; transform: translateX(-50%) translateY(20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

@keyframes toastOut {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* CONTADORES COMPARTILHADOS */
.op-contadores-compartilhados { display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; }
.op-contador-comp { background: var(--card); border-radius: 12px; padding: 14px; }
.op-contador-comp.boa { border-left: 4px solid var(--green); }
.op-contador-comp.defeito { border-left: 4px solid var(--red); }
.op-contador-comp.retrabalho { border-left: 4px solid var(--yellow); }
.op-comp-header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 8px; }
.op-comp-total { font-size: 28px; font-weight: 700; }
.op-contador-comp.boa .op-comp-total { color: var(--green); }
.op-contador-comp.defeito .op-comp-total { color: var(--red); }
.op-contador-comp.retrabalho .op-comp-total { color: var(--yellow); }
.op-comp-label { font-size: 12px; color: var(--mut); text-transform: uppercase; }
.op-comp-split { display: flex; justify-content: space-between; font-size: 12px; color: var(--mut); }
.op-comp-split span:first-child { color: var(--orange); }


/* BOTÃO MODO ADMIN */
.op-header-actions { display: flex; gap: 8px; align-items: center; }
.op-btn-admin {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 10px;
  border: 1px solid var(--orange);
  background: transparent;
  color: var(--orange);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.op-btn-admin:hover {
  background: var(--orange);
  color: white;
}


/* OPTIMISTIC UI */
.op-num.bounce {
  animation: bounce 0.3s ease;
}

@keyframes bounce {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

/* Indicador de registro pendente */
.op-registro._pending {
  opacity: 0.6;
  border-left-style: dashed !important;
}

.op-registro._pending::after {
  content: '⏳';
  margin-left: 8px;
  font-size: 10px;
}

/* Animação de sucesso no botão */
.op-btn:active {
  transform: scale(0.95);
}

.op-btn.success {
  animation: successPulse 0.3s ease;
}

@keyframes successPulse {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
  100% { box-shadow: 0 0 0 20px rgba(34, 197, 94, 0); }
}


/* FOTO PREVIEW */
.op-foto-section { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.op-btn-foto.has-photo { background: var(--green); color: white; border-color: var(--green); }
.op-foto-preview { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 2px solid var(--border); cursor: pointer; }
.op-foto-preview:hover { border-color: var(--red); opacity: 0.8; }

</style>
