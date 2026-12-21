<template>
  <section class="section">
    <!-- STATS CARDS -->
    <div class="stats-grid">
      <div class="stat-card">
        <span class="stat-label">Produção Hoje</span>
        <span class="stat-value">{{ stats.producaoHoje }}</span>
        <span class="stat-sub">Meta: {{ producaoStore.meta || '—' }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Operários Ativos</span>
        <span class="stat-value">{{ stats.ativos }}</span>
        <span class="stat-sub">de {{ stats.totalOperarios }} total</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Eficiência</span>
        <span class="stat-value">{{ stats.eficiencia }}%</span>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: stats.eficiencia + '%' }"></div>
        </div>
      </div>
      <div class="stat-card" v-if="stats.alertas > 0">
        <span class="stat-label">Alertas</span>
        <span class="stat-value alert">{{ stats.alertas }}</span>
        <span class="stat-sub">Requer atenção</span>
      </div>
    </div>

    <!-- OEE CARD -->
    <div class="card oee-card" :class="oeeHoje.classificacao">
      <div class="oee-header">
        <h3>OEE — Eficiência Geral do Equipamento</h3>
        <span class="oee-score" :class="oeeHoje.classificacao">{{ oeeHoje.oee }}%</span>
      </div>

      <div class="oee-grid">
        <div class="oee-metrico" :class="oeeHoje.disponibilidade >= 90 ? 'boa' : oeeHoje.disponibilidade >= 70 ? 'media' : 'ruim'">
          <div class="oee-metrico-header">
            <span class="oee-metrico-label">Disponibilidade</span>
            <span class="oee-metrico-valor">{{ oeeHoje.disponibilidade }}%</span>
          </div>
          <div class="oee-bar">
            <div class="oee-bar-fill" :style="{ width: oeeHoje.disponibilidade + '%' }"></div>
          </div>
          <span class="oee-metrico-sub">{{ oeeHoje.tempoProduzindo }}min produzindo / {{ oeeHoje.tempoParado }}min parado</span>
        </div>

        <div class="oee-metrico" :class="oeeHoje.performance >= 90 ? 'boa' : oeeHoje.performance >= 70 ? 'media' : 'ruim'">
          <div class="oee-metrico-header">
            <span class="oee-metrico-label">Performance</span>
            <span class="oee-metrico-valor">{{ oeeHoje.performance }}%</span>
          </div>
          <div class="oee-bar">
            <div class="oee-bar-fill" :style="{ width: oeeHoje.performance + '%' }"></div>
          </div>
          <span class="oee-metrico-sub">{{ oeeHoje.pecasPorHora }}/h (ideal: 10/h)</span>
        </div>

        <div class="oee-metrico" :class="oeeHoje.qualidade >= 95 ? 'boa' : oeeHoje.qualidade >= 85 ? 'media' : 'ruim'">
          <div class="oee-metrico-header">
            <span class="oee-metrico-label">Qualidade</span>
            <span class="oee-metrico-valor">{{ oeeHoje.qualidade }}%</span>
          </div>
          <div class="oee-bar">
            <div class="oee-bar-fill" :style="{ width: oeeHoje.qualidade + '%' }"></div>
          </div>
          <span class="oee-metrico-sub">First-pass yield: {{ firstPassYield }}%</span>
        </div>
      </div>

      <div class="cycle-time-row" v-if="cycleTime.atual > 0">
        <div class="cycle-time-item">
          <span class="cycle-label">Tempo de ciclo médio</span>
          <strong class="cycle-valor" :class="cycleTime.desvio > 10 ? 'ruim' : cycleTime.desvio > 0 ? 'media' : 'boa'">
            {{ Math.floor(cycleTime.atual / 60) }}min {{ cycleTime.atual % 60 }}s
          </strong>
        </div>
        <div class="cycle-time-item">
          <span class="cycle-label">Último intervalo</span>
          <strong class="cycle-valor" :class="cycleTime.trend">
            {{ Math.floor(cycleTime.ultimo / 60) }}min {{ cycleTime.ultimo % 60 }}s
            <span class="cycle-trend">{{ cycleTime.trend === 'melhorando' ? '↓' : cycleTime.trend === 'piorando' ? '↑' : '→' }}</span>
          </strong>
        </div>
        <div class="cycle-time-item">
          <span class="cycle-label">Ideal</span>
          <strong class="cycle-valor">6min 0s</strong>
        </div>
        <div class="cycle-time-item">
          <span class="cycle-label">Desvio</span>
          <strong class="cycle-valor" :class="cycleTime.desvio > 10 ? 'ruim' : cycleTime.desvio > 0 ? 'media' : 'boa'">
            {{ cycleTime.desvio > 0 ? '+' : '' }}{{ cycleTime.desvio }}%
          </strong>
        </div>
      </div>
    </div>

    <!-- PARETO DE PERDAS -->
    <div class="card pareto-card" v-if="paretoPerdas.length > 0">
      <div class="card-header">
        <h3>Pareto de Perdas — Top Motivos de Parada</h3>
        <span class="pareto-total">{{ paretoPerdas.reduce((s, p) => s + p.count, 0) }} paradas hoje</span>
      </div>

      <div class="pareto-lista">
        <div 
          v-for="(item, index) in paretoPerdas" 
          :key="item.motivo"
          class="pareto-item"
          :class="{ 'top-1': index === 0, 'top-2': index === 1, 'top-3': index === 2 }"
        >
          <div class="pareto-header">
            <span class="pareto-rank">#{{ index + 1 }}</span>
            <strong class="pareto-motivo">{{ item.motivo }}</strong>
            <span class="pareto-count">{{ item.count }}x</span>
          </div>
          <div class="pareto-bar-container">
            <div 
              class="pareto-bar" 
              :style="{ width: (item.count / paretoPerdas[0].count * 100) + '%' }"
            ></div>
          </div>
          <div class="pareto-footer">
            <span class="pareto-tempo">{{ item.tempoMin }}min total</span>
            <span class="pareto-percent">{{ item.percent }}% das paradas</span>
          </div>
        </div>
      </div>
    </div>

    <!-- DASHBOARD DETALHADO POR PEÇA -->
    <div class="card dashboard-pecas-card">
      <div class="card-header">
        <h3>Produção por Peça Hoje</h3>
        <span class="pecas-count">{{ producaoPorPeca.length }} tipos</span>
      </div>

      <div class="resumo-geral">
        <div class="resumo-item">
          <span class="resumo-num">{{ resumoGeral.total }}</span>
          <span class="resumo-label">Total</span>
        </div>
        <div class="resumo-item boas">
          <span class="resumo-num">{{ resumoGeral.boas }}</span>
          <span class="resumo-label">Boas</span>
        </div>
        <div class="resumo-item defeitos">
          <span class="resumo-num">{{ resumoGeral.defeitos }}</span>
          <span class="resumo-label">Defeitos</span>
        </div>
        <div class="resumo-item retrabalhos">
          <span class="resumo-num">{{ resumoGeral.retrabalhos }}</span>
          <span class="resumo-label">Retrabalho</span>
        </div>
        <div class="resumo-item qualidade" :class="resumoGeral.qualidade >= 95 ? 'boa' : resumoGeral.qualidade >= 85 ? 'media' : 'ruim'">
          <span class="resumo-num">{{ resumoGeral.qualidade }}%</span>
          <span class="resumo-label">Qualidade</span>
        </div>
      </div>

      <div class="pecas-lista">
        <div v-if="producaoPorPeca.length === 0" class="pecas-empty">
          Nenhuma peça registrada hoje ainda
        </div>

        <div 
          v-for="peca in producaoPorPeca" 
          :key="peca.nome"
          class="peca-card"
          :data-peca="peca.nome"
        >
          <div class="peca-header">
            <strong class="peca-nome">{{ peca.nome }}</strong>
            <span class="peca-total">{{ peca.total }} peças</span>
          </div>

          <!-- FOTO DA PEÇA (se tiver) -->
          <div v-if="peca.foto" class="peca-foto-container">
            <img :src="peca.foto" class="peca-foto" @click="ampliarFoto(peca.foto)">
          </div>

          <div class="peca-contadores">
            <div class="peca-contador boas">
              <span class="peca-num">{{ peca.boas }}</span>
              <span class="peca-label">Boas</span>
            </div>
            <div class="peca-contador defeitos">
              <span class="peca-num">{{ peca.defeitos }}</span>
              <span class="peca-label">Defeitos</span>
            </div>
            <div class="peca-contador retrabalhos">
              <span class="peca-num">{{ peca.retrabalhos }}</span>
              <span class="peca-label">Retrabalho</span>
            </div>
            <div class="peca-contador tempo">
              <span class="peca-num">{{ formatarHora(peca.ultimaVez) }}</span>
              <span class="peca-label">Última</span>
            </div>
          </div>

          <div class="peca-operarios">
            <span class="peca-operarios-label">Por quem:</span>
            <div class="peca-operarios-lista">
              <span 
                v-for="(stats, nome) in peca.operarios" 
                :key="nome"
                class="peca-operario-badge"
                :class="{ 'tem-defeito': stats.defeitos > 0 }"
              >
                {{ nome }}: {{ stats.boas }}<Check :size="12" /> {{ stats.defeitos > 0 ? stats.defeitos + '' : '' }} {{ stats.retrabalhos > 0 ? stats.retrabalhos + '' : '' }}
              </span>
            </div>
          </div>

          <div class="peca-qualidade-bar">
            <div 
              class="peca-qualidade-fill"
              :class="peca.boas / peca.total >= 0.95 ? 'boa' : peca.boas / peca.total >= 0.85 ? 'media' : 'ruim'"
              :style="{ width: (peca.boas / peca.total * 100) + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- GRÁFICO + MESAS + ATIVIDADE -->
    <div class="dashboard-grid">
      <div class="card">
        <h3>Produção por Hora</h3>
        <div class="chart-with-labels">
          <div v-if="producaoPorHora.every(h => h.valor === 0)" style="text-align:center;color:var(--mut);padding:40px 20px;font-size:14px">
            Sem registros de produção ainda hoje
          </div>
          <template v-else>
            <div v-for="(h, i) in producaoPorHora" :key="i" class="bar-wrapper">
              <div class="bar" :style="{height: h.valor+'%'}"></div>
              <span class="bar-label">{{ h.hora }}</span>
            </div>
          </template>
        </div>
      </div>

      <div class="card">
        <h3>Status das Mesas</h3>
        <div class="mesas-status">
          <div v-for="mesa in mesasStatus" :key="mesa.id" class="mesa-item" :class="mesa.status">
            <span class="mesa-nome">{{ mesa.nome }}</span>
            <span class="mesa-operario">{{ mesa.operario || 'Livre' }}</span>
            <span class="mesa-dot"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- ATIVIDADE RECENTE + ALERTAS + TAREFAS -->
    <div class="dashboard-grid">
      <div class="card">
        <h3>Atividade Recente</h3>
        <div class="feed">
          <div v-if="atividadeRecente.length === 0" style="text-align:center;color:var(--mut);padding:40px 20px;font-size:14px">
            Nenhuma atividade registrada hoje
          </div>
          <div v-else v-for="(item, i) in atividadeRecente" :key="i" class="feed-item">
            <component :is="item.icon" :size="18" class="feed-icon" :class="item.tipo" />
            <div class="feed-content">
              <p>{{ item.texto }}</p>
              <span class="feed-time">{{ item.hora }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card alertas-card" v-if="alertasInteligentes.length > 0">
        <div class="alertas-header">
          <h3>Alertas Inteligentes</h3>
          <span class="alertas-count">{{ alertasInteligentes.length }}</span>
        </div>
        <div class="alertas-lista">
          <div v-for="(alerta, i) in alertasInteligentes" :key="i" class="alerta-item" :class="alerta.nivel" @click="alerta.acao && alerta.acao()">
            <component :is="alerta.icon" :size="18" class="alerta-icon" />
            <div class="alerta-content">
              <strong>{{ alerta.titulo }}</strong>
              <p>{{ alerta.descricao }}</p>
            </div>
            <span class="alerta-nivel">{{ alerta.nivel === 'critico' ? '!' : 'i' }}</span>
          </div>
        </div>
      </div>

      <div class="card" v-if="tarefasAdmin.length > 0">
        <h3>Tarefas Pendentes</h3>
        <div class="tarefas-lista">
          <div v-for="(tarefa, i) in tarefasAdmin" :key="i" class="tarefa-item">
            <component :is="tarefa.icon" :size="18" class="tarefa-icon" />
            <div class="tarefa-content">
              <strong>{{ tarefa.titulo }}</strong>
              <p>{{ tarefa.descricao }}</p>
            </div>
            <button @click="tarefa.acao" class="btn-acao">Resolver</button>
          </div>
        </div>
      </div>
    </div>
  </section>
  <!-- MODAL FOTO AMPLIADA -->
  <div v-if="fotoAmpliada" class="modal-foto" @click="fotoAmpliada = null">
    <img :src="fotoAmpliada" class="modal-foto-img">
    <button class="modal-foto-close">×</button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProducaoStore } from '../stores/producao'
import { Check } from 'lucide-vue-next'

const props = defineProps({
  stats: Object,
  todosRegistros: Array,
  mesasStatus: Array,
  atividadeRecente: Array,
  alertasInteligentes: Array,
  tarefasAdmin: Array,
  producaoPorHora: Array
})

const producaoStore = useProducaoStore()

// OEE
const oeeHoje = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = props.todosRegistros?.filter(r => r.dia === hoje) || []
  const inicioTurno = new Date()
  inicioTurno.setHours(6, 0, 0, 0)
  const agora = Date.now()
  const tempoPlanejado = Math.min(28800, Math.floor((agora - inicioTurno.getTime()) / 1000))
  const paradas = regs.filter(r => r.tipo === 'parada')
  const tempoParado = paradas.reduce((sum, p) => sum + (p.duracao || 300), 0)
  const tempoProduzindo = tempoPlanejado - tempoParado
  const disponibilidade = tempoPlanejado > 0 ? Math.round((tempoProduzindo / tempoPlanejado) * 100) : 100
  const totalProduzido = regs.filter(r => r.tipo !== 'parada').length
  const horasProduzindo = tempoProduzindo / 3600
  const pecasPorHora = horasProduzindo > 0 ? Math.round(totalProduzido / horasProduzindo * 10) / 10 : 0
  const performance = Math.min(100, Math.round((pecasPorHora / 10) * 100))
  const boas = regs.filter(r => r.tipo === 'boa').length
  const total = regs.filter(r => r.tipo !== 'parada').length
  const qualidade = total > 0 ? Math.round((boas / total) * 100) : 100
  const oee = Math.round((disponibilidade / 100) * (performance / 100) * (qualidade / 100) * 100)
  return { disponibilidade, performance, qualidade, oee, tempoProduzindo: Math.round(tempoProduzindo / 60), tempoParado: Math.round(tempoParado / 60), pecasPorHora, classificacao: oee >= 85 ? 'excelente' : oee >= 60 ? 'bom' : 'atencao' }
})

// Cycle Time
const cycleTime = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo !== 'parada').sort((a, b) => a.ts - b.ts) || []
  if (regs.length < 2) return { atual: 0, ideal: 360, desvio: 0 }
  const intervalos = []
  for (let i = 1; i < regs.length; i++) intervalos.push((regs[i].ts - regs[i-1].ts) / 1000)
  const medio = intervalos.reduce((a, b) => a + b, 0) / intervalos.length
  const ultimo = intervalos[intervalos.length - 1]
  return { atual: Math.round(medio), ultimo: Math.round(ultimo), ideal: 360, desvio: Math.round(((medio - 360) / 360) * 100), trend: ultimo < medio ? 'melhorando' : ultimo > medio ? 'piorando' : 'estavel' }
})

// First-pass yield
const firstPassYield = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo !== 'parada') || []
  const boas = regs.filter(r => r.tipo === 'boa').length
  const total = regs.length
  return total > 0 ? Math.round((boas / total) * 100) : 100
})

// Pareto de perdas
const paretoPerdas = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const paradas = props.todosRegistros?.filter(r => r.dia === hoje && r.tipo === 'parada') || []
  const porMotivo = {}
  paradas.forEach(p => {
    const motivo = p.motivo || 'Sem motivo'
    if (!porMotivo[motivo]) porMotivo[motivo] = { motivo, count: 0, tempoTotal: 0 }
    porMotivo[motivo].count++
    porMotivo[motivo].tempoTotal += p.duracao || 300
  })
  return Object.values(porMotivo).sort((a, b) => b.count - a.count).slice(0, 5).map(item => ({ ...item, tempoMin: Math.round(item.tempoTotal / 60), percent: paradas.length > 0 ? Math.round((item.count / paradas.length) * 100) : 0 }))
})

// Produção por peça
const producaoPorPeca = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = props.todosRegistros?.filter(r => r.dia === hoje) || []
  const porPeca = {}
  regs.forEach(r => {
    const peca = r.peca_nome || 'Sem nome'
    if (!porPeca[peca]) porPeca[peca] = { nome: peca, total: 0, boas: 0, defeitos: 0, retrabalhos: 0, paradas: 0, operarios: {}, ultimaVez: r.ts }
    porPeca[peca].total++
    porPeca[peca][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : r.tipo === 'retrabalho' ? 'retrabalhos' : 'paradas']++
    const opNome = r.user_nome || 'Desconhecido'
    if (!porPeca[peca].operarios[opNome]) porPeca[peca].operarios[opNome] = { boas: 0, defeitos: 0, retrabalhos: 0 }
    porPeca[peca].operarios[opNome][r.tipo === 'boa' ? 'boas' : r.tipo === 'defeito' ? 'defeitos' : 'retrabalhos']++
    if (r.ts > porPeca[peca].ultimaVez) porPeca[peca].ultimaVez = r.ts
  })
  return Object.values(porPeca).sort((a, b) => b.total - a.total)
})

// Resumo geral
const resumoGeral = computed(() => {
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = props.todosRegistros?.filter(r => r.dia === hoje) || []
  const total = regs.length
  const boas = regs.filter(r => r.tipo === 'boa').length
  const defeitos = regs.filter(r => r.tipo === 'defeito').length
  const retrabalhos = regs.filter(r => r.tipo === 'retrabalho').length
  const paradas = regs.filter(r => r.tipo === 'parada').length
  return { total, boas, defeitos, retrabalhos, paradas, qualidade: total > 0 ? Math.round((boas / total) * 100) : 100 }
})

const fotoAmpliada = ref(null)
const ampliarFoto = (url) => { fotoAmpliada.value = url }

const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
</script>
