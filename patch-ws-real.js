
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Substituir dados mockados por dados reais do Supabase
const oldData = `// Dados mockados (substituir por stores reais)
const stats = ref({ producaoHoje: 145, ativos: 3, totalOperarios: 5, eficiencia: 87, alertas: 2 })
const producaoPorHora = ref([30, 45, 60, 80, 75, 90, 85, 95, 70, 60, 40, 20])
const mesasStatus = ref([
  { id: 'M1', nome: 'Mesa 1', status: 'active', operario: 'Felipe' },
  { id: 'M2', nome: 'Mesa 2', status: 'idle', operario: null },
  { id: 'M3', nome: 'Mesa 3', status: 'active', operario: 'Léo' },
  { id: 'M4', nome: 'Mesa 4', status: 'paused', operario: 'Maria' },
])
const atividadeRecente = ref([
  { tipo: 'boa', icon: '✅', texto: 'Felipe registrou BOA em CONTAINER', hora: '10:23' },
  { tipo: 'login', icon: '👤', texto: 'Léo entrou no turno', hora: '10:15' },
  { tipo: 'parada', icon: '⚠️', texto: 'Parada em MGM-2 (fio enrolou)', hora: '09:48' },
])`;

const newData = `// Dados REAIS do Supabase
const stats = ref({ producaoHoje: 0, ativos: 0, totalOperarios: 0, eficiencia: 0, alertas: 0 })
const producaoPorHora = ref([0,0,0,0,0,0,0,0,0,0,0,0])
const mesasStatus = ref([
  { id: 'M1', nome: 'Mesa 1', status: 'off', operario: null },
  { id: 'M2', nome: 'Mesa 2', status: 'off', operario: null },
  { id: 'M3', nome: 'Mesa 3', status: 'off', operario: null },
  { id: 'M4', nome: 'Mesa 4', status: 'off', operario: null },
])
const atividadeRecente = ref([])`;

if (s.includes(oldData)) {
  s = s.replace(oldData, newData);
  console.log('PATCH 1 OK: dados mockados removidos');
} else {
  console.log('PATCH 1: dados mockados nao achados');
}

// 2) Substituir onMounted por versão que carrega dados reais
const oldMounted = `onMounted(async () => {
  // Carregar dados reais dos stores
  try {
    await producaoStore.carregarRegistrosHoje()
  } catch(e) { console.log('producao:', e.message) }
  try {
    await pedidosStore.carregarPedidos(auth.user?.id)
  } catch(e) { console.log('pedidos:', e.message) }
  try {
    await chatStore.carregarConversas(auth.user?.id)
    await chatStore.carregarMensagens('geral')
  } catch(e) { console.log('chat:', e.message) }
  try {
    await dispositivosStore.carregarDispositivos()
    await dispositivosStore.carregarSolicitacoes()
  } catch(e) { console.log('dispositivos:', e.message) }
  try {
    const usuarios = await auth.getUsuarios()
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
  } catch(e) { console.log('equipe:', e.message) }
})`;

const newMounted = `const supabase = auth.supabase || null

async function carregarDadosReais() {
  if (!supabase) {
    console.log('[WS] Supabase nao disponivel, usando IndexedDB')
    await carregarDadosIndexedDB()
    return
  }

  try {
    // 1) Sessões ativas (quem tá logado agora)
    const { data: sessoes } = await supabase
      .from('sessoes_ativas')
      .select('*')

    if (sessoes) {
      stats.value.ativos = sessoes.length
      // Atualizar mesas com quem tá logado
      sessoes.forEach(sess => {
        // Por enquanto, distribuir nas mesas sequencialmente (depois terá atribuição manual)
        const mesaIndex = (sessoes.indexOf(sess) % 4)
        const mesa = mesasStatus.value[mesaIndex]
        if (mesa && sess.minutos_logado < 720) { // 12h = sessão válida
          mesa.status = 'active'
          mesa.operario = sess.nome
        }
      })
    }

    // 2) Produção de hoje
    const hoje = new Date().toISOString().slice(0, 10)
    const { data: prodHoje } = await supabase
      .from('producao')
      .select('tipo')
      .eq('dia', hoje)

    if (prodHoje) {
      const boas = prodHoje.filter(p => p.tipo === 'boa').length
      const defeitos = prodHoje.filter(p => p.tipo === 'defeito').length
      const retrabalhos = prodHoje.filter(p => p.tipo === 'retrabalho').length
      const paradas = prodHoje.filter(p => p.tipo === 'parada').length

      stats.value.producaoHoje = boas
      stats.value.alertas = defeitos + paradas
      producao.value = { boas, defeitos, retrabalhos, paradas, registros: [] }

      // Eficiência = boas / (boas + defeitos + retrabalhos) * 100
      const total = boas + defeitos + retrabalhos
      stats.value.eficiencia = total > 0 ? Math.round((boas / total) * 100) : 0
    }

    // 3) Produção por hora
    const { data: porHora } = await supabase
      .rpc('producao_por_hora', { data_dia: hoje })

    if (porHora) {
      const horas = new Array(12).fill(0)
      porHora.forEach(p => {
        if (p.hora >= 6 && p.hora <= 17) {
          horas[p.hora - 6] = p.total
        }
      })
      producaoPorHora.value = horas
    }

    // 4) Atividade recente (últimos 10 logs)
    const { data: logs } = await supabase
      .from('logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)

    if (logs) {
      atividadeRecente.value = logs.map(l => ({
        tipo: l.tipo === 'login' ? 'login' : l.tipo === 'parada' ? 'parada' : 'boa',
        icon: l.tipo === 'login' ? '👤' : l.tipo === 'parada' ? '⚠️' : '✅',
        texto: l.descricao,
        hora: new Date(l.created_at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})
      }))
    }

    // 5) Equipe
    const { data: usuarios } = await supabase
      .from('usuarios')
      .select('*')
      .eq('ativo', true)

    if (usuarios) {
      stats.value.totalOperarios = usuarios.length
      equipe.value = usuarios.map(u => {
        const sess = sessoes?.find(s => s.user_id === u.id)
        return {
          ...u,
          status: sess ? 'active' : 'inactive',
          mesa: sess ? mesasStatus.value.find(m => m.operario === u.nome)?.id || '—' : '—',
          producao: 0
        }
      })
    }

    console.log('[WS] Dados reais carregados:', {
      ativos: stats.value.ativos,
      producao: stats.value.producaoHoje,
      equipe: equipe.value.length
    })

  } catch(e) {
    console.error('[WS] Erro ao carregar dados reais:', e)
    await carregarDadosIndexedDB()
  }
}

async function carregarDadosIndexedDB() {
  // Fallback pro IndexedDB quando Supabase falhar
  try {
    await producaoStore.carregarRegistrosHoje()
    stats.value.producaoHoje = producaoStore.producaoHoje || 0
  } catch(e) { console.log('[WS] IndexedDB producao:', e.message) }

  try {
    const usuarios = await auth.getUsuarios()
    equipe.value = usuarios.map(u => ({ ...u, status: 'active', mesa: '—', producao: 0 }))
    stats.value.totalOperarios = usuarios.length
  } catch(e) { console.log('[WS] IndexedDB equipe:', e.message) }
}

onMounted(async () => {
  console.log('[WS] onMounted iniciando')
  await carregarDadosReais()
  carregando.value = false
})`;

if (s.includes(oldMounted)) {
  s = s.replace(oldMounted, newMounted);
  console.log('PATCH 2 OK: onMounted com dados reais');
} else {
  console.log('PATCH 2: onMounted nao achado');
}

// 3) Atualizar CSS das mesas pra mostrar OFF
const oldMesaCss = `.mesa-item.active { background: #dcfce7; }
.mesa-item.paused { background: #fef3c7; }
.mesa-item.idle { background: var(--bg); }`;

const newMesaCss = `.mesa-item.active { background: #dcfce7; }
.mesa-item.paused { background: #fef3c7; }
.mesa-item.off { background: var(--bg); opacity: 0.6; }
.mesa-item.off .mesa-info { color: var(--mut); font-style: italic; }`;

if (s.includes(oldMesaCss)) {
  s = s.replace(oldMesaCss, newMesaCss);
  console.log('PATCH 3 OK: CSS mesa OFF');
}

// 4) Atualizar dot das mesas OFF
const oldDot = `.mesa-item.idle .mesa-dot { background: var(--mut); }`;
const newDot = `.mesa-item.off .mesa-dot { background: var(--mut); opacity: 0.4; }`;

if (s.includes(oldDot)) {
  s = s.replace(oldDot, newDot);
  console.log('PATCH 4 OK: dot OFF');
}

fs.writeFileSync(f, s);
console.log('PATCH COMPLETO');
