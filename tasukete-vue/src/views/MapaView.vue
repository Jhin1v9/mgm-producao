<template>
  <div class="mapa-app">
    <!-- HEADER -->
    <header class="mapa-header">
      <h1><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/></svg> Mapa da Fábrica</h1>
      <span class="mapa-tempo-real">
        <span class="pulse-dot"></span>
        Tempo real
      </span>
    </header>

    <!-- RESUMO GERAL -->
    <div class="mapa-resumo">
      <div class="mapa-stat">
        <span class="mapa-num">{{ operariosAtivos.length }}</span>
        <span class="mapa-label">Ativos</span>
      </div>
      <div class="mapa-stat soldando">
        <span class="mapa-num">{{ contandoSoldando }}</span>
        <span class="mapa-label">Soldando</span>
      </div>
      <div class="mapa-stat ajustando">
        <span class="mapa-num">{{ contandoAjustando }}</span>
        <span class="mapa-label">Ajustando</span>
      </div>
      <div class="mapa-stat pausa">
        <span class="mapa-num">{{ contandoPausa }}</span>
        <span class="mapa-label">Pausa</span>
      </div>
    </div>

    <!-- MAPA DAS MESAS -->
    <div class="mapa-mesas">
      <div 
        v-for="mesa in mesas" 
        :key="mesa.id"
        class="mapa-mesa"
        :class="mesa.status"
      >
        <!-- Robô ou Pendant conforme status -->
        <div class="mapa-mesa-icon">
          <RobotSVG 
            v-if="mesa.status === 'soldando' || mesa.status === 'produzindo'" 
            :size="50" 
            :status="mesa.status"
          />
          <TeachPendantSVG 
            v-else-if="mesa.status === 'ajustando'" 
            :size="40" 
            :active="true"
          />
          <div v-else-if="mesa.status === 'lanche'" class="mapa-emoji"><Coffee :size="16" /></div>
          <div v-else-if="mesa.status === 'pausa'" class="mapa-emoji"><Pause :size="16" /></div>
          <div v-else class="mapa-emoji"><Moon :size="16" /></div>
        </div>

        <!-- Info da mesa -->
        <div class="mapa-mesa-info">
          <strong>{{ mesa.nome }}</strong>
          <span class="mapa-status">{{ formatarStatus(mesa.status) }}</span>
          <span v-if="mesa.operario" class="mapa-operario">
            <User :size="16" /> {{ mesa.operario.nome }}
          </span>
          <span v-if="mesa.peca" class="mapa-peca">
            <Package :size="16" /> {{ mesa.peca }}
          </span>
          <span v-if="mesa.robo" class="mapa-robo">
            <RobotSVG :size="16" /> {{ mesa.robo }}
          </span>
        </div>

        <!-- Indicador de tempo no status -->
        <div v-if="mesa.tempoNoStatus" class="mapa-tempo">
          {{ mesa.tempoNoStatus }}
        </div>
      </div>
    </div>

    <!-- LISTA DE ROBÔS -->
    <div class="mapa-robos">
      <h3>Status dos Robôs</h3>
      <div class="mapa-robo-item" v-for="robo in robos" :key="robo.nome" :class="robo.status">
        <RobotSVG :size="30" :status="robo.status" />
        <div class="mapa-robo-info">
          <strong>{{ robo.nome }}</strong>
          <span>{{ robo.operario || 'Sem operário' }}</span>
          <span v-if="robo.peca">{{ robo.peca }}</span>
          <!-- DOWNTIME EM TEMPO REAL -->
          <span v-if="downtimeAtual[robo.nome]" class="mapa-downtime">
            ⏱️ {{ formatarDowntime(downtimeAtual[robo.nome].segundos) }}
            — {{ downtimeAtual[robo.nome].motivo }}
          </span>
        </div>
        <span class="mapa-robo-status">{{ formatarStatus(robo.status) }}</span>
      </div>
    </div>

    <!-- ATUALIZAÇÃO -->
    <div class="mapa-atualizacao">
      <span>Última atualização: {{ ultimaAtualizacao }}</span>
      <button @click="atualizarMapa" class="btn-refresh">
        <RefreshCw :size="16" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useProducaoStore } from '../stores/producao'
import { useTurnosStore } from '../stores/turnos'
import { RefreshCw } from 'lucide-vue-next'
import RobotSVG from '../components/RobotSVG.vue'
import TeachPendantSVG from '../components/TeachPendantSVG.vue'

const producaoStore = useProducaoStore()
const turnosStore = useTurnosStore()

const ultimaAtualizacao = ref('')
let atualizacaoInterval = null

// Detectar status de um operário baseado nos registros
const detectarStatus = (userId, registros) => {
  const agora = Date.now()
  const hoje = new Date().toISOString().slice(0, 10)

  const ultimoReg = registros
    .filter(r => r.user_id === userId && r.dia === hoje)
    .sort((a, b) => b.ts - a.ts)[0]

  if (!ultimoReg) return 'offline'

  const minutosDesdeUltimo = (agora - ultimoReg.ts) / 60000

  // Offline: sem registro há mais de 10min
  if (minutosDesdeUltimo > 10) return 'offline'

  // Lanche: horário de almoço (13h-14h)
  const hora = new Date().getHours()
  if (hora >= 13 && hora < 14) return 'lanche'

  // Ajustando: parada com motivo de setup/ajuste
  if (ultimoReg.tipo === 'parada' && 
      (ultimoReg.motivo?.includes('ajuste') || 
       ultimoReg.motivo?.includes('setup') ||
       ultimoReg.motivo?.includes('programa'))) {
    return 'ajustando'
  }

  // Pausa: outro tipo de parada
  if (ultimoReg.tipo === 'parada') return 'pausa'

  // Soldando: registrou nos últimos 2min
  if (minutosDesdeUltimo <= 2) return 'soldando'

  // Produzindo: registrou há pouco
  return 'produzindo'
}

// Mesas com status em tempo real
const mesas = computed(() => {
  const regs = producaoStore.registros || []
  const ativos = turnosStore.usuariosAtivos || []

  const mesas = []
  for (let i = 1; i <= 4; i++) {
    const mesaId = 'M' + i
    const operario = ativos[i - 1]

    let status = 'livre'
    let peca = null
    let robo = null
    let tempoNoStatus = null

    if (operario) {
      status = detectarStatus(operario.id, regs)

      // Pegar última peça registrada
      const ultimoReg = regs
        .filter(r => r.user_id === operario.id && r.dia === new Date().toISOString().slice(0, 10))
        .sort((a, b) => b.ts - a.ts)[0]

      if (ultimoReg) {
        peca = ultimoReg.peca_nome
        robo = ultimoReg.robo

        // Calcular tempo no status atual
        const minutos = Math.floor((Date.now() - ultimoReg.ts) / 60000)
        if (minutos < 60) {
          tempoNoStatus = minutos + 'min'
        } else {
          tempoNoStatus = Math.floor(minutos / 60) + 'h' + (minutos % 60) + 'min'
        }
      }
    }

    mesas.push({
      id: mesaId,
      nome: 'Mesa ' + i,
      status,
      operario,
      peca,
      robo,
      tempoNoStatus
    })
  }

  return mesas
})

// Robôs MGM-1 e MGM-2
const robos = computed(() => {
  const regs = producaoStore.registros || []
  const hoje = new Date().toISOString().slice(0, 10)

  return ['MGM-1', 'MGM-2'].map(nome => {
    const ultimoReg = regs
      .filter(r => r.robo === nome && r.dia === hoje)
      .sort((a, b) => b.ts - a.ts)[0]

    if (!ultimoReg) {
      return { nome, status: 'offline', operario: null, peca: null }
    }

    const minutos = (Date.now() - ultimoReg.ts) / 60000
    let status = 'produzindo'

    if (minutos > 10) status = 'offline'
    else if (ultimoReg.tipo === 'parada') {
      if (ultimoReg.motivo?.includes('ajuste') || ultimoReg.motivo?.includes('setup')) {
        status = 'ajustando'
      } else {
        status = 'pausa'
      }
    } else if (minutos <= 2) {
      status = 'soldando'
    }

    return {
      nome,
      status,
      operario: ultimoReg.user_nome,
      peca: ultimoReg.peca_nome
    }
  })
})

// Contadores
const operariosAtivos = computed(() => turnosStore.usuariosAtivos || [])
const contandoSoldando = computed(() => mesas.value.filter(m => m.status === 'soldando').length)
const contandoAjustando = computed(() => mesas.value.filter(m => m.status === 'ajustando').length)
const contandoPausa = computed(() => mesas.value.filter(m => m.status === 'pausa' || m.status === 'lanche').length)

// Formatação
const formatarStatus = (status) => {
  const statusMap = {
    'soldando': '<Flame :size="16" /> Soldando',
    'produzindo': '<Settings :size="16" /> Produzindo',
    'ajustando': '<Wrench :size="16" /> Ajustando pontos',
    'pausa': '<Pause :size="16" /> Pausa',
    'lanche': '<Coffee :size="16" /> Pausa pro lanche',
    'offline': '<Moon :size="16" /> Offline',
    'livre': '<Check :size="16" /> Livre'
  }
  return statusMap[status] || status
}

const atualizarMapa = async () => {
  await producaoStore.carregarTodosRegistros()
  ultimaAtualizacao.value = new Date().toLocaleTimeString('pt-BR')
}

// ===== REALTIME =====
import { onRealtime } from '../lib/realtime'

let removerRealtimeListener = null

// ===== DOWNTIME TRACKING (tempo real) =====
const downtimeAtual = ref({})
let downtimeInterval = null

const formatarDowntime = (segundos) => {
  if (segundos < 60) return segundos + 's'
  const min = Math.floor(segundos / 60)
  const seg = segundos % 60
  return min + 'min ' + seg + 's'
}

const iniciarDowntimeTracking = () => {
  if (downtimeInterval) clearInterval(downtimeInterval)

  downtimeInterval = setInterval(() => {
    const agora = Date.now()
    robos.value.forEach(robo => {
      if (robo.status === 'pausa' || robo.status === 'ajustando') {
        if (!downtimeAtual.value[robo.nome]) {
          // Encontra a parada mais recente desse robô
          const ultimaParada = (producaoStore.registros || [])
            .filter(r => r.robo === robo.nome && r.tipo === 'parada')
            .sort((a, b) => b.ts - a.ts)[0]

          if (ultimaParada) {
            downtimeAtual.value[robo.nome] = {
              inicio: ultimaParada.ts,
              motivo: ultimaParada.motivo || 'Sem motivo',
              segundos: Math.floor((agora - ultimaParada.ts) / 1000)
            }
          }
        } else {
          downtimeAtual.value[robo.nome].segundos = 
            Math.floor((agora - downtimeAtual.value[robo.nome].inicio) / 1000)
        }
      } else {
        // Robô voltou — registra downtime e limpa
        if (downtimeAtual.value[robo.nome]) {
          const duracao = downtimeAtual.value[robo.nome].segundos
          console.log(`[DOWNTIME] ${robo.nome}: ${duracao}s — ${downtimeAtual.value[robo.nome].motivo}`)
          delete downtimeAtual.value[robo.nome]
        }
      }
    })
  }, 1000)
}

onMounted(async () => {
  await atualizarMapa()
  iniciarDowntimeTracking()

  // Realtime: atualiza mapa e downtime quando alguém registra
  removerRealtimeListener = onRealtime('producao', (payload) => {
    if (payload.eventType === 'INSERT') {
      atualizarMapa()

      // Se é parada, inicia downtime
      if (payload.new.tipo === 'parada') {
        downtimeAtual.value[payload.new.robo] = {
          inicio: payload.new.ts,
          motivo: payload.new.motivo || 'Sem motivo',
          segundos: 0
        }
      }

      // Se é retomada, finaliza downtime
      if (payload.new.tipo !== 'parada' && downtimeAtual.value[payload.new.robo]) {
        delete downtimeAtual.value[payload.new.robo]
      }
    }
  })
})

onUnmounted(() => {
  if (removerRealtimeListener) removerRealtimeListener()
  if (downtimeInterval) clearInterval(downtimeInterval)
})
</script>

<style scoped>
.mapa-app {
  min-height: 100vh;
  background: var(--bg);
  padding: 16px;
  padding-bottom: 32px;
}

/* HEADER */
.mapa-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.mapa-header h1 {
  margin: 0;
  font-size: 20px;
}

.mapa-tempo-real {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--green);
  font-weight: 600;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* RESUMO */
.mapa-resumo {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.mapa-stat {
  background: var(--card);
  border-radius: 10px;
  padding: 12px;
  text-align: center;
}

.mapa-stat.soldando .mapa-num { color: var(--green); }
.mapa-stat.ajustando .mapa-num { color: var(--orange); }
.mapa-stat.pausa .mapa-num { color: var(--blue); }

.mapa-num {
  display: block;
  font-size: 24px;
  font-weight: 700;
}

.mapa-label {
  font-size: 11px;
  color: var(--mut);
}

/* MESAS */
.mapa-mesas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

@media (max-width: 480px) {
  .mapa-mesas { grid-template-columns: 1fr; }
}

.mapa-mesa {
  background: var(--card);
  border-radius: 14px;
  padding: 16px;
  border: 2px solid var(--border);
  transition: all 0.3s;
}

.mapa-mesa.soldando { border-color: var(--green); background: rgba(34, 197, 94, 0.05); }
.mapa-mesa.produzindo { border-color: var(--green); }
.mapa-mesa.ajustando { border-color: var(--orange); background: rgba(255, 107, 53, 0.05); }
.mapa-mesa.pausa { border-color: var(--mut); }
.mapa-mesa.lanche { border-color: var(--blue); background: rgba(74, 158, 255, 0.05); }
.mapa-mesa.offline { border-color: var(--border); opacity: 0.6; }

.mapa-mesa-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
  min-height: 60px;
  align-items: center;
}

.mapa-emoji {
  font-size: 40px;
}

.mapa-mesa-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: center;
}

.mapa-mesa-info strong {
  font-size: 14px;
}

.mapa-status {
  font-size: 12px;
  font-weight: 600;
}

.mapa-mesa.soldando .mapa-status { color: var(--green); }
.mapa-mesa.ajustando .mapa-status { color: var(--orange); }
.mapa-mesa.lanche .mapa-status { color: var(--blue); }

.mapa-operario, .mapa-peca, .mapa-robo {
  font-size: 11px;
  color: var(--mut);
}

.mapa-tempo {
  text-align: center;
  font-size: 10px;
  color: var(--mut);
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

/* ROBÔS */
.mapa-robos {
  background: var(--card);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 16px;
}

.mapa-robos h3 {
  margin: 0 0 12px;
  font-size: 15px;
}

.mapa-robo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 10px;
  margin-bottom: 8px;
  background: var(--bg);
}

.mapa-robo-item.soldando { border-left: 3px solid var(--green); }
.mapa-robo-item.ajustando { border-left: 3px solid var(--orange); }
.mapa-robo-item.pausa, .mapa-robo-item.lanche { border-left: 3px solid var(--blue); }
.mapa-robo-item.offline { border-left: 3px solid var(--border); opacity: 0.6; }

.mapa-robo-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mapa-robo-info strong {
  font-size: 14px;
}

.mapa-robo-info span {
  font-size: 11px;
  color: var(--mut);
}

.mapa-robo-status {
  font-size: 12px;
  font-weight: 600;
}

/* ATUALIZAÇÃO */
.mapa-atualizacao {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--mut);
}

.btn-refresh {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--mut);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-refresh:hover {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

/* DOWNTIME EM TEMPO REAL */
.mapa-downtime {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--red);
  font-family: var(--mono);
}

.mapa-robo-item.pausa .mapa-downtime,
.mapa-robo-item.ajustando .mapa-downtime {
  animation: downtimePulse 1s ease-in-out infinite;
}

@keyframes downtimePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* Mesa com downtime */
.mapa-mesa.pausa .mapa-tempo,
.mapa-mesa.ajustando .mapa-tempo {
  color: var(--red);
  font-weight: 600;
}

</style>
