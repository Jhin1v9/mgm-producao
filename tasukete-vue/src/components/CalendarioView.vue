<template>
  <section class="section">
    <!-- STATS DO MÊS -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Total no Mês</span>
        <span class="stat-value">{{ statsMes.total }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Boas</span>
        <span class="stat-value green">{{ statsMes.boas }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Defeitos</span>
        <span class="stat-value red">{{ statsMes.defeitos }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Qualidade</span>
        <span class="stat-value" :class="statsMes.qualidade >= 95 ? 'green' : 'yellow'">{{ statsMes.qualidade }}%</span>
      </div>
    </div>

    <!-- CALENDÁRIO -->
    <div class="calendario-layout">
      <div class="card calendario-card">
        <div class="cal-header">
          <button @click="mesAnterior" class="cal-nav">
            <ChevronLeft :size="20" />
          </button>
          <h3>{{ nomesMeses[mesAtual] }} {{ anoAtual }}</h3>
          <button @click="proximoMes" class="cal-nav">
            <ChevronRight :size="20" />
          </button>
        </div>

        <div class="cal-grid">
          <div v-for="d in diasSemana" :key="d" class="cal-dia-semana">{{ d }}</div>
          <div 
            v-for="(dia, i) in calendarioDias" 
            :key="i" 
            class="cal-dia" 
            :class="[corProducao(dia.producao), { hoje: dia.hoje, selecionado: dia.selecionado, vazio: dia.vazio }]"
            @click="dia.dia && selecionarDia(dia)"
          >
            <span class="cal-num">{{ dia.dia || '' }}</span>
            <span v-if="dia.producao && dia.producao.total > 0" class="cal-badge">{{ dia.producao.total }}</span>
          </div>
        </div>

        <div class="cal-legenda">
          <span class="leg-item"><span class="leg-cor nenhuma"></span> Sem produção</span>
          <span class="leg-item"><span class="leg-cor baixa"></span> &lt; 20</span>
          <span class="leg-item"><span class="leg-cor media"></span> 20-49</span>
          <span class="leg-item"><span class="leg-cor alta"></span> 50+</span>
        </div>
      </div>

      <!-- DETALHE DO DIA -->
      <div class="card detalhe-card" v-if="detalheDia">
        <div class="detalhe-header">
          <h3>{{ detalheDia.data.split('-').reverse().join('/') }}</h3>
          <button @click="diaSelecionado = null" class="btn-close-sm">×</button>
        </div>

        <div class="detalhe-stats">
          <div class="dstat">
            <span class="dstat-val green">{{ detalheDia.boas }}</span>
            <span class="dstat-label">Boas</span>
          </div>
          <div class="dstat">
            <span class="dstat-val red">{{ detalheDia.defeitos }}</span>
            <span class="dstat-label">Defeitos</span>
          </div>
          <div class="dstat">
            <span class="dstat-val">{{ detalheDia.paradas }}</span>
            <span class="dstat-label">Paradas</span>
          </div>
        </div>

        <div class="detalhe-regs">
          <div v-if="detalheDia.regs.length === 0" class="drawer-empty">Sem registros</div>
          <div v-for="r in detalheDia.regs" :key="r.id" class="drawer-reg" :class="r.tipo">
            <span>{{ r.tipo }}</span>
            <span>{{ r.peca_nome || '—' }}</span>
            <span>{{ r.user_nome || '—' }}</span>
            <span>{{ formatarHora(r.ts) }}</span>
          </div>
        </div>
      </div>

      <div class="card detalhe-card vazio" v-else>
        <p style="text-align:center;color:var(--mut);padding:40px">Clique num dia pra ver detalhes</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  todosRegistros: Array
})

const mesAtual = ref(new Date().getMonth())
const anoAtual = ref(new Date().getFullYear())
const diaSelecionado = ref(null)

const nomesMeses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const diasSemana = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']

const producaoPorDia = computed(() => {
  const map = {}
  ;(props.todosRegistros || []).forEach(r => {
    if (!map[r.dia]) map[r.dia] = { boas: 0, defeitos: 0, paradas: 0, total: 0 }
    map[r.dia][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : 'paradas']++
    map[r.dia].total++
  })
  return map
})

const calendarioDias = computed(() => {
  const primeiro = new Date(anoAtual.value, mesAtual.value, 1)
  const ultimo = new Date(anoAtual.value, mesAtual.value + 1, 0)
  const dias = []

  for (let i = 0; i < primeiro.getDay(); i++) dias.push({ vazio: true })

  for (let d = 1; d <= ultimo.getDate(); d++) {
    const data = anoAtual.value + '-' + String(mesAtual.value + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
    const prod = producaoPorDia.value[data]
    dias.push({
      dia: d,
      data,
      producao: prod || null,
      hoje: data === new Date().toISOString().slice(0, 10),
      selecionado: diaSelecionado.value === data
    })
  }
  return dias
})

const statsMes = computed(() => {
  const mes = String(mesAtual.value + 1).padStart(2, '0')
  const prefix = anoAtual.value + '-' + mes
  const regs = (props.todosRegistros || []).filter(r => r.dia?.startsWith(prefix))
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length
  return { total: regs.length, boas, defeitos, qualidade: (boas + defeitos) > 0 ? Math.round((boas / (boas + defeitos)) * 100) : 100 }
})

const detalheDia = computed(() => {
  if (!diaSelecionado.value) return null
  const regs = (props.todosRegistros || []).filter(r => r.dia === diaSelecionado.value)
  return {
    data: diaSelecionado.value,
    regs: regs.sort((a, b) => b.ts - a.ts),
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    paradas: regs.filter(r => r.tipo === 'parada').length
  }
})

const mesAnterior = () => {
  if (mesAtual.value === 0) { mesAtual.value = 11; anoAtual.value-- }
  else mesAtual.value--
}

const proximoMes = () => {
  if (mesAtual.value === 11) { mesAtual.value = 0; anoAtual.value++ }
  else mesAtual.value++
}

const selecionarDia = (d) => { diaSelecionado.value = d.data }

const corProducao = (p) => {
  if (!p || p.total === 0) return 'nenhuma'
  if (p.total >= 50) return 'alta'
  if (p.total >= 20) return 'media'
  return 'baixa'
}

const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
</script>
