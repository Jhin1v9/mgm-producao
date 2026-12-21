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
import { computed, ref } from 'vue'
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

// Debug: log quando o componente monta
import { onMounted } from 'vue'
onMounted(() => {
  console.log('[DASHBOARD] Componente montado!')
  console.log('[DASHBOARD] Stats:', props.stats)
  console.log('[DASHBOARD] Registros:', props.todosRegistros?.length)

  // Log no Supabase
  try {
    fetch('https://sjfjimnalflezosnyzbo.supabase.co/rest/v1/logs_atividade', {
      method: 'POST',
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqZmppbW5hbGZsZXpvc255emJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMjYzOTcsImV4cCI6MjA4OTgwMjM5N30.KEeb_BA_fT7bXBXJ_t_qAer1MwuH-Jkb0G7ceq4wJ4s',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqZmppbW5hbGZsZXpvc255emJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyMjYzOTcsImV4cCI6MjA4OTgwMjM5N30.KEeb_BA_fT7bXBXJ_t_qAer1MwuH-Jkb0G7ceq4wJ4s',
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        id: 'log_' + Date.now() + '_dash',
        user_id: 'sistema',
        user_nome: 'DEBUG',
        acao: 'dashboard_montado',
        detalhe: 'Stats: ' + JSON.stringify(props.stats),
        categoria: 'sistema',
        ts: Date.now(),
        dia: new Date().toISOString().slice(0, 10)
      })
    })
  } catch(e) {}
})
</script>

<style scoped>
.workspace { display: flex; min-height: 100vh; background: var(--bg); }

/* SIDEBAR */
.spinner {
  width: 32px; height: 32px; border: 3px solid var(--border);
  border-top-color: var(--orange); border-radius: 50%;
  animation: spin 1s linear infinite; margin: 0 auto 12px;
}
@keyframes spin { to { transform: rotate(360deg); } }

.sidebar {
  width: 260px; 
  background: var(--card); 
  border-right: 1px solid var(--border);
  display: flex; 
  flex-direction: column; 
  position: fixed; 
  top: 0;
  left: 0;
  bottom: 0;
  height: 100vh;
  z-index: 100;
  transition: transform 0.3s;
  overflow: hidden;
}
.sidebar-header { padding: 20px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--border); }
.sidebar-logo { flex-shrink: 0; }
.sidebar-title h1 { font-size: 18px; margin: 0; }
.sidebar-title span { font-size: 12px; color: var(--mut); }

.sidebar-nav { flex: 1; overflow-y: auto; padding: 12px; }
.nav-section { margin-bottom: 20px; }
.nav-label { font-size: 11px; text-transform: uppercase; color: var(--mut); letter-spacing: 1px; padding: 0 12px; margin-bottom: 6px; display: block; }
.nav-item {
  width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  border-radius: 8px; border: none; background: none; color: var(--txt); cursor: pointer;
  font-size: 14px; transition: all 0.15s; text-align: left;
}
.nav-item:hover { background: var(--bg); }
.nav-item.active { background: var(--orange); color: white; }
.nav-icon { font-size: 18px; }
.nav-text { flex: 1; }
.nav-badge { background: var(--red); color: white; font-size: 10px; padding: 2px 6px; border-radius: 10px; font-weight: bold; }
.nav-badge.warn { background: var(--yellow); }

.sidebar-footer { 
  padding: 12px 16px; 
  border-top: 1px solid var(--border);
  background: var(--bg);
  flex-shrink: 0;
}

.user-card { 
  display: flex; 
  align-items: center; 
  gap: 10px;
  padding: 8px;
  border-radius: 10px;
  transition: background 0.2s;
}

.user-card:hover {
  background: var(--card);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-avatar-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--orange);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-info strong {
  display: block;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-info span {
  font-size: 11px;
  color: var(--mut);
  text-transform: uppercase;
}

.btn-logout {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--mut);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: var(--red);
  color: white;
}

/* MODO OPERÁRIO */
.modo-operario-btn {
  width: 100%;
  padding: 10px;
  margin-top: 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.2s;
}

.modo-operario-btn:hover {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

.modo-operario-btn.ativo {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

/* SCROLL DA SIDEBAR */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
}

.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 2px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: var(--mut);
}
.user-card { display: flex; align-items: center; gap: 10px; }
.user-avatar, .user-avatar-placeholder { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.user-avatar-placeholder { background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; }
.user-info { flex: 1; }
.user-info strong { display: block; font-size: 14px; }
.user-info span { font-size: 12px; color: var(--mut); }
.btn-logout { background: none; border: none; font-size: 20px; cursor: pointer; }

/* MAIN */
.main { flex: 1; margin-left: 260px; display: flex; flex-direction: column; }
.topbar {
  height: 64px; background: var(--card); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; gap: 16px; padding: 0 24px;
}
.btn-menu { display: none; background: none; border: none; font-size: 24px; cursor: pointer; }
.topbar h2 { flex: 1; font-size: 20px; margin: 0; }
.topbar-actions { display: flex; gap: 12px; align-items: center; }
.icon-btn { position: relative; background: none; border: none; font-size: 22px; cursor: pointer; }
.icon-btn .dot { position: absolute; top: 0; right: 0; width: 8px; height: 8px; background: var(--red); border-radius: 50%; }

.content { flex: 1; padding: 24px; overflow-y: auto; }
.section { max-width: 1200px; }

/* STATS */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { background: var(--card); border-radius: 12px; padding: 20px; border: 1px solid var(--border); }
.stat-card.warn { border-color: var(--yellow); }
.stat-label { font-size: 13px; color: var(--mut); display: block; margin-bottom: 8px; }
.stat-value { font-size: 32px; font-weight: bold; display: block; }
.stat-value.green { color: var(--green); }
.stat-value.red { color: var(--red); }
.stat-value.yellow { color: var(--yellow); }
.stat-trend { font-size: 12px; margin-top: 4px; display: block; }
.stat-trend.up { color: var(--green); }
.stat-trend.down { color: var(--red); }
.stat-sub { font-size: 12px; color: var(--mut); }
.progress-bar { height: 6px; background: var(--bg); border-radius: 3px; margin-top: 8px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--green); transition: width 0.5s; }

/* DASHBOARD GRID */
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.card { background: var(--card); border-radius: 12px; padding: 20px; border: 1px solid var(--border); margin-bottom: 16px; }
.card h3 { margin: 0 0 16px; font-size: 16px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-header h3 { margin: 0; }

.chart-placeholder { display: flex; align-items: flex-end; gap: 4px; height: 120px; }
.chart-placeholder .bar { flex: 1; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; }

.mesas-status { display: flex; flex-direction: column; gap: 8px; }
.mesa-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; background: var(--bg); }
.mesa-item.active { background: #dcfce7; }
.mesa-item.paused { background: #fef3c7; }
.mesa-item.idle { background: var(--bg); }
.mesa-nome { font-weight: bold; }
.mesa-info { flex: 1; font-size: 13px; color: var(--mut); }
.mesa-dot { width: 10px; height: 10px; border-radius: 50%; }
.mesa-item.active .mesa-dot { background: var(--green); }
.mesa-item.paused .mesa-dot { background: var(--yellow); }
.mesa-item.off .mesa-dot { background: var(--mut); opacity: 0.4; }

/* FEED */
/* FEED ATIVIDADE RECENTE — estilo WhatsApp */
.feed { display: flex; flex-direction: column; gap: 16px; padding: 4px 0; }
.feed-item { display: flex; gap: 14px; align-items: flex-start; padding: 4px 0; }
.feed-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.feed-icon.boa { background: #dcfce7; color: #16a34a; }
.feed-icon.login { background: #dbeafe; color: #2563eb; }
.feed-icon.parada { background: #fee2e2; color: #dc2626; }
.feed-icon.defeito { background: #fef3c7; color: #d97706; }
.feed-icon.retrabalho { background: #fef9c3; color: #ca8a04; }
.feed-icon.setup { background: #ffedd5; color: #ea580c; }
.feed-content { flex: 1; min-width: 0; }
.feed-content p {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--txt);
}
.feed-time {
  font-size: 12px;
  color: var(--mut);
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}

/* MAPA */
.mapa-card { overflow: hidden; }
.mapa-svg { width: 100%; height: auto; }
.mesa { fill: var(--bg); stroke: var(--border); stroke-width: 2; cursor: pointer; transition: all 0.2s; }
.mesa.active { fill: #dcfce7; stroke: var(--green); }
.mesa.paused { fill: #fef3c7; stroke: var(--yellow); }
.mesa:hover { stroke: var(--orange); stroke-width: 3; }
.mesa-label { font-size: 14px; font-weight: bold; fill: var(--txt); pointer-events: none; }
.robo { fill: var(--orange); opacity: 0.8; }
.robo-label { font-size: 12px; fill: white; font-weight: bold; }

/* TABELA */
.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; padding: 12px; border-bottom: 2px solid var(--border); font-size: 12px; text-transform: uppercase; color: var(--mut); }
.table td { padding: 12px; border-bottom: 1px solid var(--border); font-size: 14px; }
.table-avatar, .table-avatar-placeholder { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
.table-avatar-placeholder { background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; }
.badge { padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
.badge.owner { background: #fef3c7; color: #92400e; }
.badge.admin { background: #dbeafe; color: #1e40af; }
.badge.operario { background: #dcfce7; color: #166534; }
.status-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.status-dot.active { background: var(--green); }
.status-dot.inactive { background: var(--mut); }
.mono { font-family: monospace; font-size: 12px; }

/* BOTÕES */
.btn-primary { background: var(--orange); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-primary-sm { background: var(--orange); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: bold; cursor: pointer; }
.btn-secondary { background: var(--border); color: var(--txt); border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-danger { background: var(--red); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; }
.btn-sm { padding: 6px 12px; border-radius: 6px; font-size: 12px; border: none; cursor: pointer; background: var(--bg); }
.btn-sm.green { background: var(--green); color: white; }
.btn-sm.red { background: var(--red); color: white; }
.btn-icon { background: none; border: none; cursor: pointer; font-size: 16px; padding: 4px; }
.btn-icon.danger { color: var(--red); }

/* REGISTROS */
.registros-lista { display: flex; flex-direction: column; gap: 8px; }
.registro-item { display: flex; gap: 12px; padding: 10px; border-radius: 8px; background: var(--bg); align-items: center; }
.registro-item.boa { border-left: 4px solid var(--green); }
.registro-item.defeito { border-left: 4px solid var(--red); }
.reg-tipo { font-weight: bold; font-size: 12px; text-transform: uppercase; }
.registro-item.boa .reg-tipo { color: var(--green); }
.registro-item.defeito .reg-tipo { color: var(--red); }
.reg-peca { flex: 1; }
.reg-user { font-size: 13px; color: var(--mut); }
.reg-hora { font-size: 12px; color: var(--mut); }

/* PEDIDOS */
.pedidos-lista { display: flex; flex-direction: column; gap: 12px; }
.pedido-item { border-radius: 10px; padding: 16px; border-left: 4px solid var(--border); background: var(--bg); }
.pedido-item.alta { border-left-color: var(--red); }
.pedido-item.media { border-left-color: var(--yellow); }
.pedido-item.baixa { border-left-color: var(--blue); }
.pedido-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.pedido-titulo { font-weight: bold; }
.pedido-prioridade { font-size: 11px; font-weight: bold; text-transform: uppercase; padding: 2px 8px; border-radius: 10px; }
.pedido-prioridade.alta { background: #fee2e2; color: var(--red); }
.pedido-prioridade.media { background: #fef3c7; color: var(--yellow); }
.pedido-prioridade.baixa { background: #dbeafe; color: var(--blue); }
.pedido-desc { font-size: 14px; color: var(--mut); margin: 0 0 12px; }
.pedido-footer { display: flex; gap: 16px; font-size: 13px; color: var(--mut); align-items: center; }

/* CHAT */
.chat-card { display: flex; flex-direction: column; height: 500px; }
.chat-mensagens { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 12px; }
.chat-msg { display: flex; }
.chat-msg.own { justify-content: flex-end; }
.chat-bubble { max-width: 70%; background: var(--bg); border-radius: 12px; padding: 10px 14px; }
.chat-msg.own .chat-bubble { background: var(--orange); color: white; }
.chat-bubble strong { font-size: 12px; display: block; margin-bottom: 4px; }
.chat-bubble p { margin: 0; font-size: 14px; }
.chat-hora { font-size: 11px; opacity: 0.7; display: block; margin-top: 4px; text-align: right; }
.chat-input { display: flex; gap: 10px; padding: 12px; border-top: 1px solid var(--border); }
.chat-input input { flex: 1; padding: 10px; border: 1px solid var(--border); border-radius: 8px; }

/* CALENDÁRIO */
.calendario-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
.cal-dia { aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; background: var(--bg); cursor: pointer; position: relative; }
.cal-dia.hoje { background: var(--orange); color: white; }
.cal-dia.tem { border: 2px solid var(--green); }
.cal-num { font-size: 16px; font-weight: 500; }
.cal-prod { font-size: 11px; font-weight: bold; color: var(--green); }

/* DISPOSITIVOS */
.dispositivos-lista { display: flex; flex-direction: column; gap: 12px; }
.disp-item { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 10px; background: var(--bg); }
.disp-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.disp-info strong { font-size: 15px; }
.disp-info span { font-size: 13px; color: var(--mut); }
.disp-status { font-size: 12px; font-weight: bold; padding: 4px 10px; border-radius: 12px; background: var(--border); }
.disp-status.online { background: #dcfce7; color: var(--green); }

.solic-item { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 10px; background: #fef3c7; margin-bottom: 10px; }
.solic-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }

/* LOGS */
.logs-lista { display: flex; flex-direction: column; gap: 6px; max-height: 400px; overflow-y: auto; }
.log-item { display: flex; gap: 12px; padding: 10px; border-radius: 8px; background: var(--bg); font-size: 13px; align-items: center; }
.log-item.error { background: #fee2e2; }
.log-tipo { font-weight: bold; font-size: 11px; text-transform: uppercase; padding: 2px 8px; border-radius: 8px; background: var(--border); flex-shrink: 0; }
.log-item.error .log-tipo { background: var(--red); color: white; }
.log-desc { flex: 1; }
.log-user { font-size: 12px; color: var(--mut); }
.log-hora { font-size: 12px; color: var(--mut); flex-shrink: 0; }

/* FANUC */
.fanuc-upload { border: 2px dashed var(--border); border-radius: 12px; padding: 40px; text-align: center; margin-bottom: 20px; }
.file-input { display: none; }
.programas-lista { display: flex; flex-direction: column; gap: 8px; }
.prog-item { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 8px; background: var(--bg); }
.prog-nome { font-weight: bold; font-family: monospace; }
.prog-linhas { flex: 1; font-size: 13px; color: var(--mut); }
.codigo-tp { background: #1a1a2e; color: #a5f3fc; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 13px; overflow-x: auto; white-space: pre; }

/* CONFIG */
.config-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin-bottom: 20px; }
.config-item label { display: block; font-size: 13px; margin-bottom: 6px; color: var(--mut); }
.config-item input { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; }

/* RELATÓRIOS */
.relatorios-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.btn-relatorio { padding: 24px; border-radius: 12px; border: 2px solid var(--border); background: var(--card); cursor: pointer; font-size: 16px; font-weight: bold; transition: all 0.2s; }
.btn-relatorio:hover { border-color: var(--orange); background: var(--bg); }

/* DADOS */
.dados-acoes { display: flex; gap: 12px; flex-wrap: wrap; }

/* RESPONSIVE */
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar-open .sidebar { transform: translateX(0); }
  .main { margin-left: 0; }
  .btn-menu { display: block; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .dashboard-grid { grid-template-columns: 1fr; }
  .content { padding: 12px; }
  .table { display: block; }
  .table thead { display: none; }
  .table tbody { display: block; }
  .table tr { display: block; background: var(--card); border-radius: 12px; margin-bottom: 12px; padding: 14px; border: 1px solid var(--border); box-shadow: 0 2px 8px var(--shadow); }
  .table td { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
  .table td:last-child { border-bottom: none; }
  .table td::before { content: attr(data-label); font-weight: bold; color: var(--mut); font-size: 12px; text-transform: uppercase; }
  .table-avatar, .table-avatar-placeholder { width: 48px; height: 48px; }
  .stats-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stat-value { font-size: 24px; }
  .card { padding: 14px; margin-bottom: 12px; }
  .card h3 { font-size: 15px; }
  .btn-icon { padding: 8px; font-size: 18px; }
  .btn-sm { padding: 8px 14px; font-size: 13px; }
  .chat-bubble { max-width: 85%; }
  .cal-num { font-size: 14px; }
  .disp-item { flex-wrap: wrap; }
  .pedido-footer { flex-wrap: wrap; gap: 8px; }
}

/* CHART COM LABELS */
.chart-with-labels { display: flex; align-items: flex-end; gap: 6px; height: 140px; padding-bottom: 20px; position: relative; }
.bar-wrapper { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
.bar-wrapper .bar { width: 100%; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; transition: height 0.3s; }
.bar-wrapper .bar:hover { opacity: 1; }
.bar-label { font-size: 10px; color: var(--mut); margin-top: 4px; position: absolute; bottom: 0; }

/* ALERTAS */
.alertas-lista { display: flex; flex-direction: column; gap: 10px; }
.alerta-item { display: flex; gap: 12px; padding: 12px; border-radius: 8px; background: var(--bg); border-left: 3px solid var(--orange); }
.alerta-item.pedido { border-left-color: var(--red); }
.alerta-item.parada { border-left-color: var(--yellow); }
.alerta-icon { flex-shrink: 0; margin-top: 2px; }
.alerta-item.pedido .alerta-icon { color: var(--red); }
.alerta-item.parada .alerta-icon { color: var(--yellow); }
.alerta-content { flex: 1; }
.alerta-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.alerta-content p { font-size: 12px; color: var(--mut); margin: 0 0 4px; }
.alerta-hora { font-size: 11px; color: var(--mut); }

/* TAREFAS */
.tarefas-lista { display: flex; flex-direction: column; gap: 10px; }
.tarefa-item { display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 8px; background: var(--bg); }
.tarefa-icon { flex-shrink: 0; color: var(--blue); }
.tarefa-content { flex: 1; }
.tarefa-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.tarefa-content p { font-size: 12px; color: var(--mut); margin: 0; }
.btn-acao { padding: 6px 12px; border-radius: 6px; border: none; background: var(--orange); color: white; font-size: 12px; cursor: pointer; }
.btn-acao:hover { opacity: 0.9; }

/* DASHBOARD GRID 2 COLUNAS */
.dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
@media (max-width: 768px) {
  .dashboard-grid { grid-template-columns: 1fr; }
}


.filtro-periodo { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
.filtro-periodo button { padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); color: var(--txt); cursor: pointer; font-size: 13px; }
.filtro-periodo button.active { background: var(--orange); color: white; border-color: var(--orange); }
.filtro-periodo .btn-export { margin-left: auto; background: var(--green); color: white; border-color: var(--green); }
.reg-robo { font-size: 12px; color: var(--mut); }
.stat-value.blue { color: var(--blue); }


/* DRAWER USUÁRIO */
.drawer-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; justify-content: flex-end; }
.drawer { width: 400px; max-width: 90vw; height: 100%; background: var(--card); overflow-y: auto; animation: slideIn 0.3s; }
@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
.drawer-header { display: flex; align-items: center; gap: 16px; padding: 20px; border-bottom: 1px solid var(--border); }
.drawer-avatar-placeholder { width: 56px; height: 56px; border-radius: 50%; background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 600; }
.drawer-info { flex: 1; }
.drawer-info h3 { margin: 0; font-size: 18px; }
.drawer-info p { margin: 4px 0 0; font-size: 13px; color: var(--mut); }
.drawer-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--mut); padding: 0; width: 32px; height: 32px; }
.drawer-body { padding: 20px; }
.drawer-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
.dstat { text-align: center; padding: 12px; background: var(--bg); border-radius: 8px; }
.dstat-val { display: block; font-size: 24px; font-weight: 700; }
.dstat-val.green { color: var(--green); }
.dstat-val.red { color: var(--red); }
.dstat-val.yellow { color: var(--yellow); }
.dstat-label { font-size: 11px; color: var(--mut); }
.drawer-body h4 { margin: 0 0 12px; font-size: 14px; }
.drawer-regs { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.drawer-empty { text-align: center; color: var(--mut); padding: 20px; font-size: 13px; }
.drawer-reg { display: flex; justify-content: space-between; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; }
.drawer-reg.boa { border-left: 3px solid var(--green); }
.drawer-reg.defeito { border-left: 3px solid var(--red); }
.drawer-reg.retrabalho { border-left: 3px solid var(--yellow); }
.drawer-reg.parada { border-left: 3px solid var(--mut); }
.drawer-actions { display: flex; gap: 12px; }
.btn-secondary { padding: 10px 20px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); color: var(--txt); cursor: pointer; }
.row-clickable { cursor: pointer; }
.row-clickable:hover { background: var(--bg); }
.header-actions { display: flex; gap: 12px; align-items: center; }
.input-busca { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 13px; width: 200px; }


/* CALENDÁRIO */
.calendario-layout { display: grid; grid-template-columns: 1fr 350px; gap: 16px; }
@media (max-width: 900px) { .calendario-layout { grid-template-columns: 1fr; } }
.calendario-card { padding: 20px; }
.cal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.cal-header h3 { margin: 0; font-size: 18px; }
.cal-nav { width: 36px; height: 36px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); cursor: pointer; font-size: 16px; }
.cal-nav:hover { background: var(--orange); color: white; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.cal-dia-semana { text-align: center; font-size: 11px; color: var(--mut); padding: 8px 0; font-weight: 600; text-transform: uppercase; }
.cal-dia { aspect-ratio: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 8px; cursor: pointer; position: relative; transition: all 0.2s; font-size: 13px; }
.cal-dia.vazio { cursor: default; background: transparent; }
.cal-dia.nenhuma { background: var(--bg); color: var(--mut); }
.cal-dia.baixa { background: #dcfce7; color: #166534; }
.cal-dia.media { background: #86efac; color: #14532d; }
.cal-dia.alta { background: #16a34a; color: white; }
.cal-dia:hover:not(.vazio) { transform: scale(1.05); box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
.cal-dia.hoje { border: 2px solid var(--orange); }
.cal-dia.selecionado { border: 2px solid var(--blue); }
.cal-num { font-weight: 600; }
.cal-badge { position: absolute; bottom: 4px; font-size: 10px; background: rgba(0,0,0,0.2); padding: 1px 5px; border-radius: 8px; }
.cal-legenda { display: flex; gap: 16px; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border); }
.leg-item { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--mut); }
.leg-cor { width: 14px; height: 14px; border-radius: 4px; }
.leg-cor.nenhuma { background: var(--bg); border: 1px solid var(--border); }
.leg-cor.baixa { background: #dcfce7; }
.leg-cor.media { background: #86efac; }
.leg-cor.alta { background: #16a34a; }
.detalhe-card { padding: 16px; max-height: 500px; overflow-y: auto; }
.detalhe-card.vazio { display: flex; align-items: center; justify-content: center; }
.detalhe-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.detalhe-header h3 { margin: 0; font-size: 16px; }
.btn-close-sm { width: 28px; height: 28px; border-radius: 6px; border: none; background: var(--bg); color: var(--mut); cursor: pointer; font-size: 16px; }
.detalhe-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
.detalhe-regs { display: flex; flex-direction: column; gap: 6px; }


/* ===== BOTTOM TAB BAR (mobile) ===== */
.bottom-bar { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: var(--card); border-top: 1px solid var(--border); z-index: 90; padding: 4px 0 max(4px, env(safe-area-inset-bottom)); box-shadow: 0 -2px 12px rgba(0,0,0,0.08); }
.bottom-tab { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 4px; border: none; background: none; color: var(--mut); cursor: pointer; font-size: 10px; position: relative; transition: color 0.2s; }
.bottom-tab.active { color: var(--orange); }
.bottom-tab.active::before { content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 24px; height: 3px; background: var(--orange); border-radius: 0 0 4px 4px; }
.bottom-label { font-size: 10px; font-weight: 500; }
.bottom-badge { position: absolute; top: 2px; right: calc(50% - 18px); min-width: 16px; height: 16px; padding: 0 4px; background: var(--red); color: white; border-radius: 8px; font-size: 9px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

/* ===== FAB ===== */
.fab { display: none; position: fixed; bottom: 80px; right: 16px; width: 56px; height: 56px; border-radius: 50%; background: var(--orange); color: white; border: none; cursor: pointer; z-index: 95; box-shadow: 0 4px 16px rgba(0,0,0,0.2); align-items: center; justify-content: center; transition: transform 0.2s, box-shadow 0.2s; }
.fab:hover { transform: scale(1.05); box-shadow: 0 6px 20px rgba(0,0,0,0.25); }
.fab.open { transform: rotate(45deg); }
.fab-menu { display: none; position: fixed; bottom: 148px; right: 16px; z-index: 95; flex-direction: column; gap: 8px; }
.fab-item { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: var(--card); border: 1px solid var(--border); border-radius: 24px; color: var(--txt); cursor: pointer; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); white-space: nowrap; }
.fab-item:hover { background: var(--orange); color: white; border-color: var(--orange); }

/* ===== SHEET "MAIS" ===== */
.sheet-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 150; display: flex; align-items: flex-end; animation: fadeIn 0.2s; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.sheet { width: 100%; max-height: 70vh; background: var(--card); border-radius: 20px 20px 0 0; padding: 8px 20px 20px; overflow-y: auto; animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
.sheet-handle { width: 36px; height: 4px; background: var(--border); border-radius: 2px; margin: 8px auto 16px; }
.sheet-title { margin: 0 0 16px; font-size: 16px; text-align: center; }
.sheet-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.sheet-item { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 8px; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; color: var(--txt); cursor: pointer; font-size: 12px; position: relative; }
.sheet-item.active { background: var(--orange); color: white; border-color: var(--orange); }
.sheet-badge { position: absolute; top: 4px; right: 4px; min-width: 18px; height: 18px; padding: 0 5px; background: var(--red); color: white; border-radius: 9px; font-size: 10px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar.open { transform: translateX(0); }
  .main { margin-left: 0 !important; padding-bottom: 80px; }
  .bottom-bar { display: flex; }
  .fab { display: flex; }
  .fab-menu { display: flex; }
  .content { padding: 12px; }
}
@media (min-width: 769px) {
  .sidebar { transform: translateX(0); }
  .bottom-bar { display: none; }
  .fab { display: none; }
  .fab-menu { display: none; }
}


/* ALERTAS INTELIGENTES */
.alertas-card { border-left: 4px solid var(--orange); }
.alertas-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.alertas-header h3 { margin: 0; font-size: 15px; }
.alertas-count { background: var(--red); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.alerta-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 8px; margin-bottom: 8px; cursor: pointer; transition: background 0.2s; }
.alerta-item:hover { background: var(--bg); }
.alerta-item.critico { background: #fef2f2; border-left: 3px solid var(--red); }
.alerta-item.aviso { background: #fffbeb; border-left: 3px solid var(--yellow); }
.alerta-icon { flex-shrink: 0; margin-top: 2px; }
.alerta-item.critico .alerta-icon { color: var(--red); }
.alerta-item.aviso .alerta-icon { color: var(--yellow); }
.alerta-content { flex: 1; }
.alerta-content strong { font-size: 13px; display: block; margin-bottom: 2px; }
.alerta-content p { font-size: 12px; color: var(--mut); margin: 0; }
.alerta-nivel { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.alerta-item.critico .alerta-nivel { background: var(--red); color: white; }
.alerta-item.aviso .alerta-nivel { background: var(--yellow); color: white; }


/* CHAT MELHORADO */
.chat-layout { display: grid; grid-template-columns: 300px 1fr; gap: 0; height: calc(100vh - 140px); }
.chat-sidebar { border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.chat-sidebar.hidden { display: none; }
.chat-sidebar-header { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid var(--border); }
.chat-sidebar-header h3 { margin: 0; font-size: 16px; }
.chat-badge { background: var(--red); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; font-weight: 600; }
.chat-conversas { flex: 1; overflow-y: auto; }
.chat-conversa { display: flex; align-items: center; gap: 12px; padding: 12px 16px; cursor: pointer; border-bottom: 1px solid var(--border); transition: background 0.2s; }
.chat-conversa:hover { background: var(--bg); }
.chat-conversa.active { background: var(--bg); border-left: 3px solid var(--orange); }
.conversa-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--orange); color: white; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 600; flex-shrink: 0; }
.conversa-info { flex: 1; min-width: 0; }
.conversa-info strong { display: block; font-size: 14px; margin-bottom: 2px; }
.conversa-preview { font-size: 12px; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
.conversa-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.conversa-hora { font-size: 11px; color: var(--mut); }
.conversa-badge { background: var(--green); color: white; font-size: 10px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-weight: 600; }

.chat-main { display: flex; flex-direction: column; overflow: hidden; }
.chat-main.active { display: flex; }
.chat-header { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border); }
.chat-voltar { display: none; background: none; border: none; cursor: pointer; color: var(--txt); padding: 4px; }
.chat-header-info h3 { margin: 0; font-size: 15px; }
.chat-digitando { font-size: 12px; color: var(--green); }

.chat-mensagens { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 8px; }
.chat-data-sep { text-align: center; margin: 12px 0; }
.chat-data-sep span { background: var(--bg); color: var(--mut); font-size: 11px; padding: 4px 12px; border-radius: 12px; }
.chat-msg { display: flex; gap: 8px; align-items: flex-end; }
.chat-msg.own { flex-direction: row-reverse; }
.chat-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--blue); color: white; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0; }
.chat-bubble { max-width: 70%; padding: 10px 14px; border-radius: 16px; background: var(--bg); position: relative; }
.chat-msg.own .chat-bubble { background: #dcf8c6; color: #1a1a1a; }
.chat-bubble-header strong { font-size: 12px; color: var(--orange); display: block; margin-bottom: 4px; }
.chat-bubble p { margin: 0; font-size: 14px; line-height: 1.4; word-break: break-word; }
.chat-img { max-width: 200px; border-radius: 8px; margin-top: 6px; cursor: pointer; }
.chat-bubble-footer { display: flex; align-items: center; gap: 4px; justify-content: flex-end; margin-top: 4px; }
.chat-hora { font-size: 11px; color: var(--mut); }
.chat-status { font-size: 11px; color: var(--mut); }
.chat-status.lido { color: var(--blue); }
.chat-bubble.typing { display: flex; gap: 4px; padding: 16px 20px; }
.typing-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--mut); animation: typing 1.4s infinite; }
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typing { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }

.chat-input-area { display: flex; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--border); background: var(--card); }
.chat-input { flex: 1; padding: 12px 16px; border-radius: 24px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; outline: none; }
.chat-input:focus { border-color: var(--orange); }
.chat-btn-icon { width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--bg); color: var(--mut); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.chat-btn-icon:hover { background: var(--border); }
.chat-btn-send { width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--orange); color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.chat-btn-send:disabled { opacity: 0.5; cursor: not-allowed; }

.modal-foto { position: fixed; inset: 0; background: rgba(0,0,0,0.9); z-index: 300; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.modal-foto-img { max-width: 90vw; max-height: 90vh; border-radius: 8px; }
.modal-foto-close { position: absolute; top: 20px; right: 20px; width: 40px; height: 40px; border-radius: 50%; border: none; background: rgba(255,255,255,0.2); color: white; font-size: 24px; cursor: pointer; }

/* RESPONSIVE CHAT */
@media (max-width: 768px) {
  .chat-layout { grid-template-columns: 1fr; height: calc(100vh - 180px); }
  .chat-sidebar { display: flex; }
  .chat-sidebar.hidden { display: none; }
  .chat-main { display: none; }
  .chat-main.active { display: flex; }
  .chat-voltar { display: block; }
  .chat-bubble { max-width: 85%; }
}


/* RELATÓRIOS */
.relatorio-grafico { padding: 20px 0; }
.relatorio-barras { display: flex; align-items: flex-end; gap: 8px; height: 200px; padding-bottom: 24px; position: relative; }
.relatorio-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; position: relative; }
.relatorio-bar { width: 100%; background: var(--orange); border-radius: 4px 4px 0 0; opacity: 0.8; transition: height 0.3s; position: relative; min-height: 4px; }
.relatorio-bar:hover { opacity: 1; }
.relatorio-bar-val { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 11px; font-weight: 600; color: var(--txt); }
.relatorio-bar-dia { position: absolute; bottom: -20px; font-size: 10px; color: var(--mut); }
.relatorio-tabela { display: flex; flex-direction: column; gap: 4px; }
.relatorio-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; gap: 8px; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; align-items: center; }
.relatorio-row.relatorio-header { background: var(--border); font-weight: 600; font-size: 12px; text-transform: uppercase; }
.relatorio-row .green { color: var(--green); font-weight: 600; }
.relatorio-row .red { color: var(--red); font-weight: 600; }


/* CONFIG ALERTAS */
.config-alertas { margin-top: 20px; }
.config-toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--border); }
.config-toggle-info strong { font-size: 14px; display: block; margin-bottom: 4px; }
.config-toggle-info p { font-size: 12px; color: var(--mut); margin: 0; }
.toggle { position: relative; width: 48px; height: 26px; flex-shrink: 0; }
.toggle input { opacity: 0; width: 0; height: 0; }
.toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border); border-radius: 26px; transition: 0.3s; }
.toggle-slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; }
.toggle input:checked + .toggle-slider { background: var(--orange); }
.toggle input:checked + .toggle-slider:before { transform: translateX(22px); }
.config-slider-row { padding: 16px 0; border-bottom: 1px solid var(--border); }
.config-slider-info strong { font-size: 14px; display: block; margin-bottom: 4px; }
.config-slider-info p { font-size: 12px; color: var(--mut); margin: 0 0 12px; }
.config-slider-control { display: flex; align-items: center; gap: 12px; }
.config-slider-control input[type="range"] { flex: 1; height: 6px; border-radius: 3px; background: var(--border); outline: none; -webkit-appearance: none; }
.config-slider-control input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: var(--orange); cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,0.2); }
.slider-value { font-size: 14px; font-weight: 600; color: var(--orange); min-width: 48px; text-align: right; }


/* DRAWER DISPOSITIVO */
.drawer-dispositivo { margin: 16px 0; padding: 12px; background: var(--bg); border-radius: 8px; }
.drawer-dispositivo h4 { margin: 0 0 10px; font-size: 13px; color: var(--mut); text-transform: uppercase; }
.disp-status { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.disp-status.autorizado { color: var(--green); }
.disp-status.sem_dispositivo { color: var(--mut); }
.disp-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: pulse 2s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.disp-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid var(--border); font-size: 12px; }
.disp-row:last-child { border-bottom: none; }
.disp-row span { color: var(--mut); }
.disp-row code { background: var(--card); padding: 2px 6px; border-radius: 4px; font-size: 11px; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }


/* WIZARD */
.wizard-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s; }
.wizard { width: 100%; max-width: 480px; background: var(--card); border-radius: 20px; overflow: hidden; animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1); max-height: 90vh; display: flex; flex-direction: column; }
.wizard-header { padding: 20px 20px 0; }
.wizard-header h3 { margin: 0 0 16px; font-size: 18px; text-align: center; }
.wizard-progress { display: flex; align-items: center; justify-content: center; gap: 0; margin-bottom: 20px; }
.wizard-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--border); transition: all 0.3s; }
.wizard-dot.active { background: var(--orange); }
.wizard-dot.done { background: var(--green); }
.wizard-line { width: 40px; height: 2px; background: var(--border); transition: all 0.3s; }
.wizard-line.done { background: var(--green); }
.wizard-body { flex: 1; overflow-y: auto; padding: 0 20px; }
.wizard-step { padding: 10px 0; }
.wizard-step h4 { margin: 0 0 16px; font-size: 15px; color: var(--mut); text-transform: uppercase; letter-spacing: 0.5px; }
.wizard-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.wizard-opt { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 12px; border-radius: 12px; border: 2px solid var(--border); background: var(--bg); color: var(--txt); cursor: pointer; font-size: 13px; font-weight: 600; transition: all 0.2s; }
.wizard-opt:hover { border-color: var(--orange); }
.wizard-opt.selected { border-color: var(--orange); background: var(--orange); color: white; }
.wizard-opt.boa.selected { background: var(--green); border-color: var(--green); }
.wizard-opt.defeito.selected { background: var(--red); border-color: var(--red); }
.wizard-opt.retrabalho.selected { background: var(--yellow); border-color: var(--yellow); }
.wizard-opt.parada.selected { background: var(--mut); border-color: var(--mut); }
.wizard-opt.alta.selected { background: var(--red); border-color: var(--red); }
.wizard-opt.media.selected { background: var(--yellow); border-color: var(--yellow); }
.wizard-opt.baixa.selected { background: var(--green); border-color: var(--green); }
.wizard-field { margin-bottom: 14px; }
.wizard-field label { display: block; font-size: 12px; color: var(--mut); margin-bottom: 6px; font-weight: 500; }
.wizard-field input, .wizard-field select, .wizard-field textarea { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; outline: none; }
.wizard-field input:focus, .wizard-field select:focus, .wizard-field textarea:focus { border-color: var(--orange); }
.wizard-ou { text-align: center; font-size: 12px; color: var(--mut); margin: 8px 0; }
.wizard-resumo { padding: 12px; background: var(--bg); border-radius: 8px; margin-top: 12px; }
.wizard-resumo p { margin: 0; font-size: 13px; color: var(--mut); }
.wizard-footer { display: flex; gap: 12px; padding: 16px 20px 20px; }
.wizard-footer button { flex: 1; padding: 14px; border-radius: 12px; border: none; font-size: 15px; font-weight: 600; cursor: pointer; }


/* HEADER FANUC */
.header-brand { display: flex; align-items: center; gap: 10px; flex: 1; }
.fanuc-arm { animation: armIdle 3s ease-in-out infinite; }
@keyframes armIdle { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-2deg); } }
.arm-segment { animation: armMove 2s ease-in-out infinite; transform-origin: 50px 60px; }
@keyframes armMove { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-4deg); } }
.arm-wrist { animation: wristMove 2s ease-in-out infinite; transform-origin: 38px 32px; }
@keyframes wristMove { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
.weld-spark .spark { animation: sparkFly 1.2s ease-out infinite; opacity: 0; }
.spark.s1 { animation-delay: 0s; }
.spark.s2 { animation-delay: 0.15s; }
.spark.s3 { animation-delay: 0.3s; }
.spark.s4 { animation-delay: 0.45s; }
.spark.s5 { animation-delay: 0.6s; }
@keyframes sparkFly { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(-4px, -8px) scale(0.3); } }
.brand-text { display: flex; flex-direction: column; }
.brand-name { margin: 0; font-size: 16px; font-weight: 800; color: var(--orange); letter-spacing: 1.5px; line-height: 1; }
.brand-sub { font-size: 10px; color: var(--mut); margin-top: 2px; }
@media (max-width: 480px) {
  .brand-name { font-size: 14px; }
  .brand-sub { font-size: 9px; }
  .fanuc-arm { width: 36px; height: 36px; }
}


/* ADMINISTRAÇÃO DE DISPOSITIVOS */
.solicitacoes-lista { display: flex; flex-direction: column; gap: 12px; }
.solicitacao-item { display: flex; gap: 16px; padding: 16px; background: var(--bg); border-radius: 12px; border-left: 4px solid var(--orange); }
.sol-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.sol-icon.novo { background: #dbeafe; color: var(--blue); }
.sol-icon.troca { background: #fef3c7; color: var(--yellow); }
.sol-icon.desbloqueio { background: #fee2e2; color: var(--red); }
.sol-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.sol-info strong { font-size: 14px; }
.sol-usuario { font-size: 13px; color: var(--orange); font-weight: 600; }
.sol-hardware { font-size: 12px; color: var(--mut); }
.sol-ip { font-size: 11px; color: var(--mut); font-family: monospace; }
.sol-msg { font-size: 12px; font-style: italic; color: var(--txt); padding: 6px; background: var(--card); border-radius: 6px; margin-top: 4px; }
.sol-data { font-size: 11px; color: var(--mut); margin-top: 4px; }
.sol-acoes { display: flex; flex-direction: column; gap: 8px; justify-content: center; }
.btn-success-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--green); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn-danger-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--red); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn-warning-sm { padding: 8px 16px; border-radius: 8px; border: none; background: var(--yellow); color: white; font-size: 12px; font-weight: 600; cursor: pointer; }

.dispositivos-lista { display: flex; flex-direction: column; gap: 12px; }
.disp-item { display: flex; gap: 16px; padding: 16px; background: var(--bg); border-radius: 12px; align-items: flex-start; }
.disp-item.bloqueado { opacity: 0.7; border-left: 4px solid var(--red); }
.disp-icon { width: 48px; height: 48px; border-radius: 12px; background: var(--card); display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--orange); }
.disp-icon.bloqueado { color: var(--red); }
.disp-info { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.disp-info strong { font-size: 14px; }
.disp-usuario { font-size: 13px; color: var(--orange); font-weight: 600; }
.disp-detail { font-size: 11px; color: var(--mut); font-family: monospace; }
.disp-motivo { font-size: 12px; color: var(--red); font-style: italic; }
.disp-acoes { display: flex; gap: 8px; align-items: center; }
.empty-state { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }

/* MODAIS */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; }
.modal { width: 100%; max-width: 400px; background: var(--card); border-radius: 16px; padding: 24px; }
.modal h3 { margin: 0 0 12px; font-size: 18px; }
.modal p { margin: 0 0 12px; color: var(--mut); font-size: 14px; }
.modal textarea { width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; resize: vertical; }
.modal-acoes { display: flex; gap: 12px; margin-top: 16px; }
.modal-acoes button { flex: 1; padding: 12px; border-radius: 8px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; }
.btn-danger { background: var(--red); color: white; }


/* LOGS DE ATIVIDADE */
.logs-card { border-left: 4px solid var(--blue); }
.logs-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.logs-card .card-header h3 { margin: 0; font-size: 15px; }
.btn-refresh-sm { width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--mut); cursor: pointer; display: flex; align-items: center; justify-content: center; }
.btn-refresh-sm:hover { background: var(--orange); color: white; border-color: var(--orange); }
.logs-lista { display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto; }
.logs-empty { text-align: center; color: var(--mut); padding: 20px; font-size: 13px; }
.log-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; background: var(--bg); border-radius: 8px; font-size: 13px; }
.log-icone { font-size: 16px; flex-shrink: 0; }
.log-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.log-info strong { font-size: 13px; }
.log-acao { font-size: 12px; color: var(--txt); }
.log-detalhe { font-size: 11px; color: var(--mut); font-style: italic; }
.log-hora { font-size: 11px; color: var(--mut); flex-shrink: 0; }
.log-item.login { border-left: 3px solid var(--green); }
.log-item.logout { border-left: 3px solid var(--mut); }
.log-item.registrar_producao { border-left: 3px solid var(--orange); }
.log-item.exportar_csv { border-left: 3px solid var(--blue); }
.log-item.registrar_parada { border-left: 3px solid var(--yellow); }


/* FORMULÁRIO MODAL */
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; color: var(--mut); margin-bottom: 6px; font-weight: 500; }
.form-group input, .form-group select { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--txt); font-size: 14px; }
.form-group input:focus, .form-group select:focus { border-color: var(--orange); outline: none; }


/* CONTROLE DE HORAS */
.horas-tabela { display: flex; flex-direction: column; gap: 4px; }
.horas-row { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr 1fr 0.8fr 0.8fr; gap: 8px; padding: 10px 12px; background: var(--bg); border-radius: 6px; font-size: 13px; align-items: center; }
.horas-row.horas-header { background: var(--border); font-weight: 600; font-size: 11px; text-transform: uppercase; }
.horas-row.aberto { border-left: 3px solid var(--green); }
.horas-valor { font-weight: 700; color: var(--orange); }
.horas-extra { font-weight: 600; color: var(--red); }
.horas-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }
.turno-atual { display: flex; justify-content: space-between; align-items: center; padding: 16px; background: var(--bg); border-radius: 10px; }
.turno-atual strong { display: block; font-size: 15px; }
.turno-atual span { font-size: 13px; color: var(--mut); }
.btn-full { width: 100%; padding: 16px; font-size: 16px; }


/* SETUP INTELIGENTE */
.setup-total-tempo { display: flex; justify-content: space-between; align-items: center; padding: 16px; background: var(--bg); border-radius: 10px; font-size: 14px; }
.setup-total-tempo strong { font-size: 18px; color: var(--orange); }
.setup-hint { text-align: center; color: var(--mut); font-size: 12px; margin-top: 8px; }
.setups-lista { display: flex; flex-direction: column; gap: 16px; }
.setup-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }
.setup-card { background: var(--bg); border-radius: 12px; padding: 16px; border-left: 4px solid var(--border); }
.setup-card.valeu { border-left-color: var(--green); }
.setup-card.neutro { border-left-color: var(--yellow); }
.setup-card.nao_valeu { border-left-color: var(--red); }
.setup-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.setup-info { display: flex; flex-direction: column; gap: 4px; }
.setup-info strong { font-size: 14px; }
.setup-info span { font-size: 12px; color: var(--mut); }
.setup-duracao { font-size: 20px; font-weight: 700; color: var(--orange); }
.setup-analise { margin-top: 12px; }
.setup-comparacao { display: grid; grid-template-columns: 1fr auto 1fr; gap: 16px; align-items: center; margin-bottom: 12px; }
.setup-lado { text-align: center; padding: 12px; background: var(--card); border-radius: 10px; }
.setup-lado.antes { border: 2px solid var(--red); }
.setup-lado.depois { border: 2px solid var(--green); }
.setup-lado-label { display: block; font-size: 10px; color: var(--mut); text-transform: uppercase; margin-bottom: 4px; }
.setup-lado-valor { display: block; font-size: 28px; font-weight: 700; }
.setup-lado.antes .setup-lado-valor { color: var(--red); }
.setup-lado.depois .setup-lado-valor { color: var(--green); }
.setup-lado-detail { display: block; font-size: 11px; color: var(--mut); margin-top: 4px; }
.setup-seta { text-align: center; font-size: 16px; font-weight: 700; }
.setup-veredito { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border-radius: 8px; margin-bottom: 12px; }
.setup-veredito.green { background: #dcfce7; color: #166534; }
.setup-veredito.yellow { background: #fef9c3; color: #854d0e; }
.setup-veredito.red { background: #fee2e2; color: #991b1b; }
.setup-veredito-icone { font-size: 20px; flex-shrink: 0; }
.setup-veredito-texto { font-size: 13px; font-weight: 600; line-height: 1.4; }
.setup-detalhes { display: flex; gap: 16px; flex-wrap: wrap; }
.setup-detalhe { font-size: 12px; color: var(--mut); }


/* LOGS SEPARADOS */
.logs-trabalho-card { border-left: 4px solid var(--green); }
.logs-sistema-card { border-left: 4px solid var(--mut); opacity: 0.9; }
.logs-count { background: var(--mut); color: white; font-size: 11px; padding: 2px 8px; border-radius: 10px; }
.log-item.trabalho { border-left: 3px solid var(--green); }
.log-item.sistema { border-left: 3px solid var(--mut); }
.log-item.trabalho.peca_boa { border-left-color: var(--green); }
.log-item.trabalho.peca_defeito { border-left-color: var(--red); }
.log-item.trabalho.peca_retrabalho { border-left-color: var(--yellow); }
.log-item.trabalho.almoco, .log-item.trabalho.pausa { border-left-color: var(--blue); }
.log-item.trabalho.setup_inicio, .log-item.trabalho.setup_fim { border-left-color: var(--orange); }
.log-header { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.log-device { font-size: 10px; color: var(--mut); background: var(--bg); padding: 2px 6px; border-radius: 4px; }
.log-meta { font-size: 10px; color: var(--mut); margin-top: 4px; }


/* MAPA EM TEMPO REAL */
.mapa-tempo-real { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
@media (max-width: 600px) { .mapa-tempo-real { grid-template-columns: 1fr; } }
.mapa-mesa-card { background: var(--card); border-radius: 14px; padding: 14px; border: 2px solid var(--border); display: flex; align-items: center; gap: 12px; }
.mapa-mesa-card.soldando { border-color: var(--green); background: rgba(34, 197, 94, 0.05); }
.mapa-mesa-card.produzindo { border-color: var(--green); }
.mapa-mesa-card.ajustando { border-color: var(--orange); background: rgba(255, 107, 53, 0.05); }
.mapa-mesa-card.pausa { border-color: var(--mut); }
.mapa-mesa-card.lanche { border-color: var(--blue); background: rgba(74, 158, 255, 0.05); }
.mapa-mesa-card.offline { border-color: var(--border); opacity: 0.6; }
.mapa-mesa-icon { flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.mapa-emoji-lg { font-size: 36px; }
.mapa-mesa-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.mapa-mesa-info strong { font-size: 14px; }
.mapa-mesa-status { font-size: 12px; font-weight: 600; }
.mapa-mesa-card.soldando .mapa-mesa-status { color: var(--green); }
.mapa-mesa-card.ajustando .mapa-mesa-status { color: var(--orange); }
.mapa-mesa-card.lanche .mapa-mesa-status { color: var(--blue); }
.mapa-mesa-user, .mapa-mesa-peca { font-size: 11px; color: var(--mut); }
.mapa-mesa-tempo { font-size: 10px; color: var(--mut); flex-shrink: 0; }
.mapa-robos-lista { display: flex; flex-direction: column; gap: 8px; }
.mapa-robo-row { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 10px; background: var(--bg); }
.mapa-robo-row.soldando { border-left: 3px solid var(--green); }
.mapa-robo-row.ajustando { border-left: 3px solid var(--orange); }
.mapa-robo-row.pausa, .mapa-robo-row.lanche { border-left: 3px solid var(--blue); }
.mapa-robo-row.offline { border-left: 3px solid var(--border); opacity: 0.6; }
.mapa-robo-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.mapa-robo-info strong { font-size: 13px; }
.mapa-robo-info span { font-size: 11px; color: var(--mut); }
.mapa-robo-status { font-size: 12px; font-weight: 600; }


/* CHAT STATUS (estilo WhatsApp) */
.chat-status {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  margin-left: 4px;
}

.chat-status .status-icon {
  letter-spacing: -2px;
}

.chat-status.enviado {
  color: #8696a0; /* Cinza WhatsApp */
}

.chat-status.entregue {
  color: #8696a0; /* Cinza WhatsApp */
}

.chat-status.lido {
  color: #53bdeb; /* Azul WhatsApp */
}

.chat-status .status-tempo {
  font-size: 9px;
  margin-left: 4px;
  opacity: 0.7;
}

/* Animação quando muda de status */
.chat-status {
  transition: color 0.3s ease;
}

/* Bolha de mensagem própria (verde WhatsApp) */
.chat-msg.own .chat-bubble {
  background: #d9fdd3 !important; /* Verde claro WhatsApp */
  color: #111b21;
}

.chat-msg:not(.own) .chat-bubble {
  background: #ffffff;
  color: #111b21;
}

/* Dark mode */
body.dark-mode .chat-msg.own .chat-bubble {
  background: #005c4b !important;
  color: #e9edef;
}

body.dark-mode .chat-msg:not(.own) .chat-bubble {
  background: #202c33;
  color: #e9edef;
}

body.dark-mode .chat-status.enviado,
body.dark-mode .chat-status.entregue {
  color: #8696a0;
}

body.dark-mode .chat-status.lido {
  color: #53bdeb;
}


/* ===== DASHBOARD DETALHADO POR PEÇA ===== */
.dashboard-pecas-card { margin-bottom: 16px; }
.dashboard-pecas-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.pecas-count { font-size: 12px; color: var(--mut); background: var(--bg); padding: 4px 12px; border-radius: 12px; }

/* Resumo geral */
.resumo-geral { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 16px; }
.resumo-item { text-align: center; padding: 12px; background: var(--bg); border-radius: 10px; }
.resumo-num { display: block; font-size: 22px; font-weight: 700; }
.resumo-label { font-size: 11px; color: var(--mut); }
.resumo-item.boas .resumo-num { color: var(--green); }
.resumo-item.defeitos .resumo-num { color: var(--red); }
.resumo-item.retrabalhos .resumo-num { color: var(--yellow); }
.resumo-item.qualidade.boa .resumo-num { color: var(--green); }
.resumo-item.qualidade.media .resumo-num { color: var(--yellow); }
.resumo-item.qualidade.ruim .resumo-num { color: var(--red); }

/* Lista de peças */
.pecas-lista { display: flex; flex-direction: column; gap: 12px; }
.pecas-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }

/* Card de peça */
.peca-card { background: var(--bg); border-radius: 12px; padding: 14px; border-left: 4px solid var(--border); transition: all 0.3s; }
.peca-card:hover { transform: translateX(4px); box-shadow: 0 2px 8px rgba(0,0,0,0.1); }

.peca-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.peca-nome { font-size: 15px; font-weight: 700; color: var(--txt); }
.peca-total { font-size: 12px; color: var(--mut); background: var(--card); padding: 2px 10px; border-radius: 10px; }

.peca-contadores { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
.peca-contador { text-align: center; padding: 8px; background: var(--card); border-radius: 8px; }
.peca-num { display: block; font-size: 18px; font-weight: 700; }
.peca-label { font-size: 10px; color: var(--mut); text-transform: uppercase; }
.peca-contador.boas .peca-num { color: var(--green); }
.peca-contador.defeitos .peca-num { color: var(--red); }
.peca-contador.retrabalhos .peca-num { color: var(--yellow); }
.peca-contador.tempo .peca-num { color: var(--blue); font-size: 14px; }

.peca-operarios { margin-bottom: 10px; }
.peca-operarios-label { font-size: 11px; color: var(--mut); display: block; margin-bottom: 4px; }
.peca-operarios-lista { display: flex; flex-wrap: wrap; gap: 6px; }
.peca-operario-badge { font-size: 11px; padding: 4px 10px; border-radius: 12px; background: var(--card); color: var(--txt); }
.peca-operario-badge.tem-defeito { background: rgba(239, 68, 68, 0.1); border: 1px solid var(--red); }

.peca-qualidade-bar { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
.peca-qualidade-fill { height: 100%; transition: width 0.3s ease; }
.peca-qualidade-fill.boa { background: var(--green); }
.peca-qualidade-fill.media { background: var(--yellow); }
.peca-qualidade-fill.ruim { background: var(--red); }

/* Responsive */
@media (max-width: 480px) {
  .resumo-geral { grid-template-columns: repeat(3, 1fr); }
  .peca-contadores { grid-template-columns: repeat(2, 1fr); }
}

/* Animação quando nova peça aparece */
@keyframes pecaNova {
  0% { opacity: 0; transform: translateY(-10px); }
  100% { opacity: 1; transform: translateY(0); }
}

.peca-card { animation: pecaNova 0.4s ease; }


/* ===== OEE CARD ===== */
.oee-card { margin-bottom: 16px; border-left: 4px solid var(--border); }
.oee-card.excelente { border-left-color: var(--green); }
.oee-card.bom { border-left-color: var(--yellow); }
.oee-card.atencao { border-left-color: var(--red); }

.oee-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.oee-header h3 { margin: 0; font-size: 16px; }
.oee-score { font-size: 32px; font-weight: 800; }
.oee-score.excelente { color: var(--green); }
.oee-score.bom { color: var(--yellow); }
.oee-score.atencao { color: var(--red); }

.oee-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
@media (max-width: 600px) { .oee-grid { grid-template-columns: 1fr; } }

.oee-metrico { padding: 12px; background: var(--bg); border-radius: 10px; }
.oee-metrico-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.oee-metrico-label { font-size: 12px; color: var(--mut); font-weight: 500; }
.oee-metrico-valor { font-size: 24px; font-weight: 700; }
.oee-metrico.boa .oee-metrico-valor { color: var(--green); }
.oee-metrico.media .oee-metrico-valor { color: var(--yellow); }
.oee-metrico.ruim .oee-metrico-valor { color: var(--red); }

.oee-bar { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; margin-bottom: 6px; }
.oee-bar-fill { height: 100%; border-radius: 3px; transition: width 0.3s ease; }
.oee-metrico.boa .oee-bar-fill { background: var(--green); }
.oee-metrico.media .oee-bar-fill { background: var(--yellow); }
.oee-metrico.ruim .oee-bar-fill { background: var(--red); }

.oee-metrico-sub { font-size: 11px; color: var(--mut); }

/* Cycle Time */
.cycle-time-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding-top: 12px; border-top: 1px solid var(--border); }
@media (max-width: 600px) { .cycle-time-row { grid-template-columns: repeat(2, 1fr); } }

.cycle-time-item { text-align: center; }
.cycle-label { display: block; font-size: 11px; color: var(--mut); margin-bottom: 4px; }
.cycle-valor { font-size: 18px; font-weight: 700; }
.cycle-valor.boa { color: var(--green); }
.cycle-valor.media { color: var(--yellow); }
.cycle-valor.ruim { color: var(--red); }
.cycle-valor.melhorando { color: var(--green); }
.cycle-valor.piorando { color: var(--red); }
.cycle-valor.estavel { color: var(--blue); }

.cycle-trend { font-size: 14px; margin-left: 4px; }


/* ===== PARETO DE PERDAS ===== */
.pareto-card { margin-bottom: 16px; border-left: 4px solid var(--yellow); }
.pareto-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.pareto-total { font-size: 12px; color: var(--mut); background: var(--bg); padding: 4px 12px; border-radius: 12px; }

.pareto-lista { display: flex; flex-direction: column; gap: 12px; }

.pareto-item { background: var(--bg); border-radius: 10px; padding: 12px; }
.pareto-item.top-1 { border-left: 4px solid var(--red); }
.pareto-item.top-2 { border-left: 4px solid var(--orange); }
.pareto-item.top-3 { border-left: 4px solid var(--yellow); }

.pareto-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.pareto-rank { font-size: 12px; font-weight: 700; color: var(--mut); }
.pareto-item.top-1 .pareto-rank { color: var(--red); }
.pareto-item.top-2 .pareto-rank { color: var(--orange); }
.pareto-item.top-3 .pareto-rank { color: var(--yellow); }

.pareto-motivo { flex: 1; font-size: 14px; }
.pareto-count { font-size: 16px; font-weight: 700; color: var(--txt); }

.pareto-bar-container { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; margin-bottom: 8px; }
.pareto-bar { height: 100%; border-radius: 4px; transition: width 0.3s ease; }
.pareto-item.top-1 .pareto-bar { background: var(--red); }
.pareto-item.top-2 .pareto-bar { background: var(--orange); }
.pareto-item.top-3 .pareto-bar { background: var(--yellow); }
.pareto-item:not(.top-1):not(.top-2):not(.top-3) .pareto-bar { background: var(--mut); }

.pareto-footer { display: flex; justify-content: space-between; font-size: 12px; color: var(--mut); }
.pareto-tempo { font-weight: 500; }
.pareto-percent { font-weight: 600; }


/* NAV ACTION (Modo Operário) */
.nav-item.nav-action {
  border-left: 3px solid var(--orange);
  background: rgba(255, 107, 53, 0.08);
}

.nav-item.nav-action:hover {
  background: rgba(255, 107, 53, 0.15);
}

.nav-item.nav-action .nav-icon {
  color: var(--orange);
}


/* LOGS */
.logs-count { font-size: 12px; color: var(--mut); background: var(--bg); padding: 4px 12px; border-radius: 12px; }
.logs-lista { display: flex; flex-direction: column; gap: 6px; max-height: 500px; overflow-y: auto; }
.logs-empty { text-align: center; color: var(--mut); padding: 40px; font-size: 14px; }
.log-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--bg); border-radius: 8px; font-size: 13px; }
.log-item.trabalho { border-left: 3px solid var(--green); }
.log-item.sistema { border-left: 3px solid var(--mut); }
.log-cat { font-size: 10px; padding: 2px 8px; border-radius: 8px; background: var(--card); color: var(--mut); text-transform: uppercase; font-weight: 600; }
.log-acao { flex: 1; }
.log-user { color: var(--mut); font-size: 12px; }
.log-hora { color: var(--mut); font-size: 11px; }

</style>
