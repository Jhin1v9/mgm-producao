<template>
  <section class="section">
    <!-- FILTROS -->
    <div class="filtro-periodo">
      <button @click="periodo = 'hoje'" :class="{ active: periodo === 'hoje' }">Hoje</button>
      <button @click="periodo = 'semana'" :class="{ active: periodo === 'semana' }">7 dias</button>
      <button @click="periodo = 'mes'" :class="{ active: periodo === 'mes' }">30 dias</button>
      <button @click="periodo = 'trimestre'" :class="{ active: periodo === 'trimestre' }">90 dias</button>
    </div>

    <!-- TOTAIS -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total</span>
        <span class="stat-value">{{ dados.totais.total }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Boas</span>
        <span class="stat-value green">{{ dados.totais.boas }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Defeitos</span>
        <span class="stat-value red">{{ dados.totais.defeitos }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Qualidade</span>
        <span class="stat-value" :class="dados.totais.qualidade >= 95 ? 'green' : 'yellow'">{{ dados.totais.qualidade }}%</span>
      </div>
    </div>

    <!-- GRÁFICO -->
    <div class="card">
      <h3>Produção por Dia</h3>
      <div class="relatorio-grafico">
        <div v-if="grafico.length === 0" style="text-align:center;color:var(--mut);padding:40px;font-size:14px">
          Sem dados no período
        </div>
        <div v-else class="relatorio-barras">
          <div v-for="(d, i) in grafico" :key="i" class="relatorio-bar-col">
            <div class="relatorio-bar" :style="{height: d.altura + '%'}">
              <span class="relatorio-bar-val">{{ d.total }}</span>
            </div>
            <span class="relatorio-bar-dia">{{ d.dia }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- POR USUÁRIO -->
    <div class="card">
      <h3>Por Operário</h3>
      <div class="relatorio-tabela">
        <div class="relatorio-row relatorio-header">
          <span>Nome</span>
          <span>Boas</span>
          <span>Defeitos</span>
          <span>Total</span>
          <span>Qualidade</span>
        </div>
        <div v-for="u in dados.porUsuario" :key="u.id" class="relatorio-row">
          <span>{{ u.nome }}</span>
          <span class="green">{{ u.boas }}</span>
          <span class="red">{{ u.defeitos }}</span>
          <span>{{ u.total }}</span>
          <span>{{ u.boas + u.defeitos > 0 ? Math.round((u.boas / (u.boas + u.defeitos)) * 100) : 100 }}%</span>
        </div>
      </div>
    </div>

    <!-- POR PEÇA -->
    <div class="card">
      <h3>Por Peça</h3>
      <div class="relatorio-tabela">
        <div class="relatorio-row relatorio-header">
          <span>Peça</span>
          <span>Boas</span>
          <span>Defeitos</span>
          <span>Total</span>
          <span>Qualidade</span>
        </div>
        <div v-for="p in dados.porPeca" :key="p.peca" class="relatorio-row">
          <span>{{ p.peca }}</span>
          <span class="green">{{ p.boas }}</span>
          <span class="red">{{ p.defeitos }}</span>
          <span>{{ p.total }}</span>
          <span>{{ p.boas + p.defeitos > 0 ? Math.round((p.boas / (p.boas + p.defeitos)) * 100) : 100 }}%</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  todosRegistros: Array
})

const periodo = ref('semana')

const dados = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  let dataInicio
  if (periodo.value === 'hoje') dataInicio = hoje
  else if (periodo.value === 'semana') dataInicio = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
  else if (periodo.value === 'mes') dataInicio = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
  else dataInicio = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10)

  const regs = (props.todosRegistros || []).filter(r => r.dia >= dataInicio && r.dia <= hoje)

  const porDia = {}
  regs.forEach(r => {
    if (!porDia[r.dia]) porDia[r.dia] = { boas: 0, defeitos: 0, retrabalhos: 0, paradas: 0, total: 0 }
    porDia[r.dia][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : r.tipo === 'retrabalho' ? 'retrabalhos' : 'paradas']++
    porDia[r.dia].total++
  })

  const porUsuario = {}
  regs.forEach(r => {
    if (!porUsuario[r.user_id]) porUsuario[r.user_id] = { nome: r.user_nome, boas: 0, defeitos: 0, total: 0 }
    porUsuario[r.user_id][r.tipo === 'boa' ? 'boas' : 'defeitos']++
    porUsuario[r.user_id].total++
  })

  const porPeca = {}
  regs.forEach(r => {
    if (!r.peca_nome) return
    if (!porPeca[r.peca_nome]) porPeca[r.peca_nome] = { boas: 0, defeitos: 0, total: 0 }
    porPeca[r.peca_nome][r.tipo === 'boa' ? 'boas' : 'defeitos']++
    porPeca[r.peca_nome].total++
  })

  const total = regs.length
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length

  return {
    porDia: Object.entries(porDia).map(([dia, v]) => ({ dia, ...v })).sort((a, b) => a.dia.localeCompare(b.dia)),
    porUsuario: Object.entries(porUsuario).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.total - a.total),
    porPeca: Object.entries(porPeca).map(([peca, v]) => ({ peca, ...v })).sort((a, b) => b.total - a.total),
    totais: { total, boas, defeitos, qualidade: (boas + defeitos) > 0 ? Math.round((boas / (boas + defeitos)) * 100) : 100 }
  }
})

const grafico = computed(() => {
  const dadosDia = dados.value.porDia
  if (dadosDia.length === 0) return []
  const maxTotal = Math.max(...dadosDia.map(d => d.total), 1)
  return dadosDia.map(d => ({
    dia: d.dia.split('-').slice(2).join('/'),
    total: d.total,
    altura: Math.round((d.total / maxTotal) * 100)
  }))
})
</script>
