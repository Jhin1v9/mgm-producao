<template>
  <section class="section">
    <!-- FILTRO -->
    <div class="filtro-periodo">
      <button @click="periodo = 'hoje'" :class="{ active: periodo === 'hoje' }">Hoje</button>
      <button @click="periodo = 'ontem'" :class="{ active: periodo === 'ontem' }">Ontem</button>
      <button @click="periodo = 'semana'" :class="{ active: periodo === 'semana' }">Semana</button>
      <button @click="exportarCSV" class="btn-export" title="Exportar CSV">
        <Download :size="14" /> CSV
      </button>
    </div>

    <!-- MÉTRICAS -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Boas</span>
        <span class="stat-value green">{{ producaoFiltrada.boas }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Defeitos</span>
        <span class="stat-value red">{{ producaoFiltrada.defeitos }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Retrabalho</span>
        <span class="stat-value yellow">{{ producaoFiltrada.retrabalhos }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Paradas</span>
        <span class="stat-value">{{ producaoFiltrada.paradas }}</span>
      </div>
    </div>

    <!-- MÉTRICAS AVANÇADAS (só hoje) -->
    <div class="stats-grid" v-if="periodo === 'hoje'">
      <div class="stat-card">
        <span class="stat-label">Peças/Hora</span>
        <span class="stat-value blue">{{ metricasAvancadas.pecasPorHora }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Tempo/Peça</span>
        <span class="stat-value">{{ metricasAvancadas.tempoPorPeca }} min</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Tempo Produtivo</span>
        <span class="stat-value green">{{ metricasAvancadas.tempoProdutivo }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Qualidade</span>
        <span class="stat-value" :class="metricasAvancadas.qualidade >= 95 ? 'green' : 'yellow'">{{ metricasAvancadas.qualidade }}%</span>
      </div>
    </div>

    <!-- REGISTROS -->
    <div class="card">
      <h3>Registros ({{ producaoFiltrada.registros.length }})</h3>
      <div class="registros-lista">
        <div v-if="producaoFiltrada.registros.length === 0" style="text-align:center;color:var(--mut);padding:40px;font-size:14px">
          Nenhum registro neste período
        </div>
        <div v-else v-for="r in producaoFiltrada.registros" :key="r.id" class="registro-item" :class="r.tipo" :data-reg-id="r.id">
          <span class="reg-tipo">{{ r.tipo }}</span>
          <span class="reg-peca">{{ r.peca_nome || '—' }}</span>
          <span class="reg-user">{{ r.user_nome || '—' }}</span>
          <span class="reg-robo">{{ r.robo || '—' }}</span>
          <span class="reg-hora">{{ formatarHora(r.ts) }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Download } from 'lucide-vue-next'
import { useLogsStore } from '../stores/logs'

const props = defineProps({
  todosRegistros: Array
})

const logsStore = useLogsStore()
const periodo = ref('hoje')

const producaoFiltrada = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const ontem = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  const semanaAtras = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)

  let regs = []
  if (periodo.value === 'hoje') {
    regs = props.todosRegistros?.filter(r => r.dia === hoje) || []
  } else if (periodo.value === 'ontem') {
    regs = props.todosRegistros?.filter(r => r.dia === ontem) || []
  } else {
    regs = props.todosRegistros?.filter(r => r.dia >= semanaAtras) || []
  }

  return {
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    retrabalhos: regs.filter(r => r.tipo === 'retrabalho').length,
    paradas: regs.filter(r => r.tipo === 'parada').length,
    registros: regs.sort((a, b) => b.ts - a.ts)
  }
})

const metricasAvancadas = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const boas = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo === 'boa') || []
  const total = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo !== 'parada') || []

  if (boas.length === 0) return { pecasPorHora: 0, tempoPorPeca: 0, tempoProdutivo: '0h', qualidade: 100 }

  const agora = new Date()
  const inicioTurno = new Date()
  inicioTurno.setHours(6, 0, 0, 0)
  const horasDecorridas = Math.max(0.5, (agora - inicioTurno) / (1000 * 60 * 60))

  const pecasPorHora = (boas.length / horasDecorridas).toFixed(1)
  const tempoPorPeca = ((horasDecorridas * 60) / boas.length).toFixed(1)

  const paradas = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo === 'parada') || []
  const minutosParada = paradas.length * 10
  const minutosProdutivos = Math.max(0, (horasDecorridas * 60) - minutosParada)
  const tempoProdutivo = Math.floor(minutosProdutivos / 60) + 'h' + Math.round(minutosProdutivos % 60) + 'm'

  const qualidade = total.length > 0 ? Math.round((boas.length / total.length) * 100) : 100

  return { pecasPorHora, tempoPorPeca, tempoProdutivo, qualidade }
})

const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

const exportarCSV = () => {
  logsStore.registrarLogSistema('exportar_csv', 'Exportou relatório ' + periodo.value)
  const regs = producaoFiltrada.value.registros
  if (regs.length === 0) return alert('Sem registros pra exportar')

  const header = 'Data,Hora,Tipo,Peça,Robô,Mesa,Operário,Motivo\n'
  const rows = regs.map(r => {
    return [r.dia || '', formatarHora(r.ts), r.tipo, r.peca_nome || '', r.robo || '', r.mesa || '', r.user_nome || '', r.motivo || ''].join(',')
  }).join('\n')

  const blob = new Blob([header + rows], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'producao_' + periodo.value + '_' + new Date().toISOString().slice(0,10) + '.csv'
  a.click()
  URL.revokeObjectURL(url)
}
</script>
