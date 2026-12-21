<template>
  <div class="op-app">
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
        <button v-if="auth.user?.role === 'admin' || auth.user?.role === 'owner'" @click="irProAdmin" class="op-btn-admin">
          <Shield :size="18" />
        </button>
        <button @click="logout" class="op-logout"><LogOut :size="20" /></button>
      </div>
    </header>

    <!-- MODO PARCEIRO -->
    <div v-if="modoParceiro" class="op-parceiro">
      <Users :size="16" />
      <span>Parceiro: {{ parceiroNome }}</span>
    </div>

    <!-- META -->
    <div class="op-meta">
      <div class="op-meta-info">
        <span>Meta</span>
        <strong>{{ producaoHoje }}/{{ metaDia }}</strong>
      </div>
      <div class="op-meta-bar">
        <div class="op-meta-fill" :style="{ width: Math.min(100, (producaoHoje / metaDia) * 100) + '%' }"></div>
      </div>
    </div>

    <!-- CONTADORES -->
    <div class="op-contadores">
      <div class="op-cont boa">
        <span class="op-num">{{ contadores.boa }}</span>
        <span>Boas</span>
      </div>
      <div class="op-cont defeito">
        <span class="op-num">{{ contadores.defeito }}</span>
        <span>Defeitos</span>
      </div>
      <div class="op-cont retrabalho">
        <span class="op-num">{{ contadores.retrabalho }}</span>
        <span>Retrabalho</span>
      </div>
    </div>

    <!-- BOTÕES GRANDES (1 toque) -->
    <div class="op-botoes">
      <button @click="registrar('boa')" class="op-btn boa" :disabled="registrando">
        <Check :size="56" />
        <span>BOA</span>
      </button>

      <button @click="registrar('defeito')" class="op-btn defeito" :disabled="registrando">
        <X :size="56" />
        <span>DEFEITO</span>
      </button>

      <button @click="registrar('retrabalho')" class="op-btn retrabalho" :disabled="registrando">
        <RotateCcw :size="56" />
        <span>RETRABALHO</span>
      </button>
    </div>

    <!-- FOTO -->
    <div class="op-foto">
      <button @click="tirarFoto" class="op-btn-foto" :class="{ 'has-photo': fotoPeca }">
        <Camera :size="20" />
        <span>{{ fotoPeca ? 'Foto OK' : 'Foto' }}</span>
      </button>
      <input type="file" ref="fileInput" @change="processarFoto" accept="image/*" capture="environment" style="display:none">
      <img v-if="fotoPeca" :src="fotoPeca" class="op-foto-preview" @click="fotoPeca = null">
    </div>

    <!-- PARADA -->
    <button @click="modalParada = true" class="op-btn-parada">
      <Pause :size="18" />
      <span>Parada</span>
    </button>

    <!-- HISTÓRICO -->
    <div class="op-historico">
      <h3>Hoje</h3>
      <div class="op-regs">
        <div v-if="meusRegistros.length === 0" class="op-empty">Nada ainda</div>
        <div v-for="r in meusRegistros.slice(0, 5)" :key="r.id" class="op-reg" :class="r.tipo">
          <span>{{ r.tipo }}</span>
          <span>{{ r.peca_nome || '—' }}</span>
          <span>{{ formatarHora(r.ts) }}</span>
        </div>
      </div>
    </div>

    <!-- MODAL PARADA -->
    <div v-if="modalParada" class="op-modal-overlay" @click="modalParada = false">
      <div class="op-modal" @click.stop>
        <h3>Parada</h3>
        <select v-model="motivoParada">
          <option value="">Motivo...</option>
          <option value="fio_enrolando">Fio enrolando</option>
          <option value="falta_material">Falta material</option>
          <option value="ajuste">Ajuste</option>
          <option value="manutencao">Manutenção</option>
          <option value="outro">Outro</option>
        </select>
        <textarea v-if="motivoParada === 'outro'" v-model="motivoOutro" placeholder="Qual?" rows="2"></textarea>
        <div class="op-modal-acoes">
          <button @click="modalParada = false">Cancelar</button>
          <button @click="confirmarParada" class="op-btn-confirmar">OK</button>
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
const motivoOutro = ref('')
const modoParceiro = ref(false)
const parceiroNome = ref('')
const metaDia = ref(100)

const toast = ref({ mostrar: false, mensagem: '', tipo: '' })

const turnoAtual = computed(() => {
  const h = new Date().getHours()
  if (h >= 6 && h < 14) return '6h-14h'
  if (h >= 14 && h < 22) return '14h-22h'
  return 'Fora'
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

const meusRegistros = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  return producaoStore.registros?.filter(r => r.dia === hoje && r.user_id === auth.user?.id) || []
})

const mostrarToast = (msg, tipo = 'ok') => {
  toast.value = { mostrar: true, mensagem: msg, tipo }
  setTimeout(() => { toast.value.mostrar = false }, 2000)
}

const registrar = async (tipo) => {
  if (registrando.value) return

  // Optimistic UI
  const temp = {
    id: 'temp_' + Date.now(),
    tipo,
    peca_nome: 'Peça',
    user_id: auth.user.id,
    user_nome: auth.user.nome,
    robo: 'MGM-1',
    mesa: 'M1',
    foto: fotoPeca.value,
    dia: new Date().toISOString().slice(0, 10),
    ts: Date.now(),
    _pending: true
  }

  producaoStore.registros.unshift(temp)
  mostrarToast(tipo.toUpperCase())

  try {
    await producaoStore.registrarProducao(
      tipo, 'Peça', auth.user.id, auth.user.nome, 'MGM-1', 'M1', '', fotoPeca.value
    )
    fotoPeca.value = null
  } catch (e) {
    const idx = producaoStore.registros.findIndex(r => r.id === temp.id)
    if (idx > -1) producaoStore.registros.splice(idx, 1)
    mostrarToast('Erro', 'erro')
  }
}

const tirarFoto = () => fileInput.value?.click()

const processarFoto = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const scale = 800 / img.width
      canvas.width = 800
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      fotoPeca.value = canvas.toDataURL('image/jpeg', 0.7)
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const confirmarParada = async () => {
  const motivo = motivoParada.value === 'outro' ? motivoOutro.value : motivoParada.value
  if (!motivo) return
  await producaoStore.registrarProducao('parada', '', auth.user.id, auth.user.nome, 'MGM-1', 'M1', motivo)
  modalParada.value = false
  mostrarToast('Parada')
}

const irProAdmin = () => router.push('/workspace')
const logout = () => { auth.logout(); router.push('/login') }
const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

onMounted(async () => {
  await producaoStore.carregarTodosRegistros()
  const ativos = turnosStore.usuariosAtivos || []
  if (ativos.length > 1) {
    const parceiro = ativos.find(u => u.id !== auth.user?.id)
    if (parceiro) { modoParceiro.value = true; parceiroNome.value = parceiro.nome }
  }
})
</script>

<style scoped>
.op-app { min-height: 100vh; background: var(--bg); padding: 16px; padding-bottom: 32px; }

.op-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.op-user { display: flex; align-items: center; gap: 10px; }
.op-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; }
.op-user strong { display: block; font-size: 15px; }
.op-user span { font-size: 12px; color: var(--mut); }
.op-header-actions { display: flex; gap: 8px; }
.op-btn-admin { width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--orange); background: transparent; color: var(--orange); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.op-logout { width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); color: var(--mut); cursor: pointer; display: flex; align-items: center; justify-content: center; }

.op-parceiro { display: flex; align-items: center; gap: 6px; padding: 8px 12px; background: rgba(74,158,255,0.1); color: var(--blue); border-radius: 8px; margin-bottom: 12px; font-size: 13px; font-weight: 600; }

.op-meta { background: var(--card); border-radius: 12px; padding: 14px; margin-bottom: 12px; }
.op-meta-info { display: flex; justify-content: space-between; margin-bottom: 8px; }
.op-meta-info span { font-size: 13px; color: var(--mut); }
.op-meta-info strong { font-size: 22px; color: var(--orange); }
.op-meta-bar { height: 6px; background: var(--bg); border-radius: 3px; overflow: hidden; }
.op-meta-fill { height: 100%; background: var(--orange); border-radius: 3px; transition: width 0.3s; }

.op-contadores { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
.op-cont { background: var(--card); border-radius: 10px; padding: 12px; text-align: center; }
.op-cont.boa .op-num { color: var(--green); }
.op-cont.defeito .op-num { color: var(--red); }
.op-cont.retrabalho .op-num { color: var(--yellow); }
.op-num { display: block; font-size: 28px; font-weight: 700; }
.op-cont span:last-child { font-size: 11px; color: var(--mut); }

.op-botoes { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
.op-btn { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 22px; border-radius: 14px; border: none; font-size: 20px; font-weight: 700; cursor: pointer; color: white; transition: transform 0.1s; }
.op-btn:active { transform: scale(0.97); }
.op-btn:disabled { opacity: 0.6; }
.op-btn.boa { background: var(--green); }
.op-btn.defeito { background: var(--red); }
.op-btn.retrabalho { background: var(--yellow); }

.op-foto { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.op-btn-foto { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); color: var(--txt); font-size: 14px; cursor: pointer; }
.op-btn-foto.has-photo { background: var(--green); color: white; border-color: var(--green); }
.op-foto-preview { width: 50px; height: 50px; object-fit: cover; border-radius: 8px; border: 2px solid var(--border); cursor: pointer; }

.op-btn-parada { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--card); color: var(--txt); font-size: 14px; cursor: pointer; margin-bottom: 16px; }

.op-historico { background: var(--card); border-radius: 12px; padding: 14px; }
.op-historico h3 { margin: 0 0 10px; font-size: 14px; }
.op-regs { display: flex; flex-direction: column; gap: 6px; }
.op-empty { text-align: center; color: var(--mut); padding: 20px; font-size: 13px; }
.op-reg { display: flex; justify-content: space-between; padding: 8px 10px; background: var(--bg); border-radius: 6px; font-size: 12px; }
.op-reg.boa { border-left: 3px solid var(--green); }
.op-reg.defeito { border-left: 3px solid var(--red); }
.op-reg.retrabalho { border-left: 3px solid var(--yellow); }
.op-reg.parada { border-left: 3px solid var(--mut); }

.op-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 200; display: flex; align-items: flex-end; }
.op-modal { width: 100%; background: var(--card); border-radius: 16px 16px 0 0; padding: 20px; }
.op-modal h3 { margin: 0 0 12px; }
.op-modal select, .op-modal textarea { width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; margin-bottom: 10px; }
.op-modal-acoes { display: flex; gap: 10px; }
.op-modal-acoes button { flex: 1; padding: 12px; border-radius: 8px; border: none; font-size: 14px; cursor: pointer; }
.op-modal-acoes button:first-child { background: var(--bg); color: var(--txt); border: 1px solid var(--border); }
.op-btn-confirmar { background: var(--orange); color: white; }

.op-toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); padding: 12px 24px; border-radius: 24px; font-size: 14px; font-weight: 600; color: white; z-index: 300; }
.op-toast.ok { background: var(--green); }
.op-toast.erro { background: var(--red); }
</style>
