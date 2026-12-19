
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Substituir o bloco de dados mockados por imports de stores + dados reativos
const oldScript = `import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import FanucLogo from '../components/FanucLogo.vue'
import DeviceIcon from '../components/DeviceIcon.vue'
import ThemeToggle from '../components/ThemeToggle.vue'

const router = useRouter()
const auth = useAuthStore()

const sidebarOpen = ref(false)
const secaoAtiva = ref('visao')
const mostrarNotificacoes = ref(false)
const mostrarAddUsuario = ref(false)
const mostrarNovoPedido = ref(false)
const mostrarImport = ref(false)

const navPrincipal = [
  { id: 'visao', icon: '📊', label: 'Visão Geral' },
  { id: 'mapa', icon: '🏭', label: 'Mapa da Fábrica' },
  { id: 'equipe', icon: '👥', label: 'Equipe' },
]

const navProducao = [
  { id: 'producao', icon: '📦', label: 'Produção' },
  { id: 'pedidos', icon: '📋', label: 'Pedidos', badge: '3' },
  { id: 'chat', icon: '💬', label: 'Chat' },
  { id: 'calendario', icon: '📅', label: 'Calendário' },
]

const navSistema = [
  { id: 'dispositivos', icon: '📱', label: 'Dispositivos', badge: '2' },
  { id: 'logs', icon: '📝', label: 'Logs' },
  { id: 'seguranca', icon: '🔐', label: 'Segurança' },
  { id: 'fanuc', icon: '🤖', label: 'FANUC Programas' },
  { id: 'relatorios', icon: '📊', label: 'Relatórios' },
  { id: 'dados', icon: '🗄️', label: 'Dados' },
  { id: 'config', icon: '⚙️', label: 'Configurações' },
]

const secaoTitulo = computed(() => {
  const all = [...navPrincipal, ...navProducao, ...navSistema]
  return all.find(n => n.id === secaoAtiva.value)?.label || 'Dashboard'
})

// Dados mockados (substituir por stores reais)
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
])
const equipe = ref([
  { id: 1, nome: 'Abner Gabriel', matricula: '0801', role: 'owner', status: 'active', mesa: '—', producao: 0, foto: null },
  { id: 2, nome: 'Elias Israel', matricula: '7741', role: 'admin', status: 'active', mesa: 'M2', producao: 45, foto: null },
  { id: 3, nome: 'Felipe Santos', matricula: '2851', role: 'operario', status: 'active', mesa: 'M1', producao: 38, foto: null },
])
const producao = ref({ boas: 45, defeitos: 2, retrabalhos: 1, paradas: 1, registros: [] })
const pedidos = ref([
  { id: 1, titulo: 'Produzir ALSINA hoje', prioridade: 'alta', descricao: 'Meta: 50 peças até 14h', criadoPorNome: 'Abner', confirmacoes: [], status: 'ativo' },
])
const chatMensagens = ref([])
const novaMensagem = ref('')
const dispositivos = ref([])
const solicitacoesDispositivo = ref([])
const logs = ref([])
const logsSeguranca = ref([])
const tentativasFalhas = ref([])
const programasTP = ref([])
const programaSelecionado = ref(null)
const calendarioDias = ref([])
const config = ref({ apiUrl: '', metaPadrao: 200, timeoutSessao: 12 })
const notificacoesNaoLidas = ref(3)

const getMesaStatus = (id) => mesasStatus.value.find(m => m.id === id)?.status || 'idle'
const selecionarMesa = (id) => console.log('Mesa selecionada:', id)
const formatarHora = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'}) : '—'
const logout = () => { auth.logout(); router.push('/login') }

onMounted(() => {
  // Carregar dados dos stores
})`;

const newScript = `import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useProducaoStore } from '../stores/producao'
import { usePedidosStore } from '../stores/pedidos'
import { useChatStore } from '../stores/chat'
import { useDispositivosStore } from '../stores/dispositivos'
import FanucLogo from '../components/FanucLogo.vue'
import DeviceIcon from '../components/DeviceIcon.vue'
import ThemeToggle from '../components/ThemeToggle.vue'

const router = useRouter()
const auth = useAuthStore()
const producaoStore = useProducaoStore()
const pedidosStore = usePedidosStore()
const chatStore = useChatStore()
const dispositivosStore = useDispositivosStore()

const sidebarOpen = ref(false)
const secaoAtiva = ref('visao')
const mostrarNotificacoes = ref(false)
const mostrarAddUsuario = ref(false)
const mostrarNovoPedido = ref(false)
const mostrarImport = ref(false)

const navPrincipal = [
  { id: 'visao', icon: '📊', label: 'Visão Geral' },
  { id: 'mapa', icon: '🏭', label: 'Mapa da Fábrica' },
  { id: 'equipe', icon: '👥', label: 'Equipe' },
]

const navProducao = [
  { id: 'producao', icon: '📦', label: 'Produção' },
  { id: 'pedidos', icon: '📋', label: 'Pedidos', badge: computed(() => pedidosStore.totalPendentes || '') },
  { id: 'chat', icon: '💬', label: 'Chat' },
  { id: 'calendario', icon: '📅', label: 'Calendário' },
]

const navSistema = [
  { id: 'dispositivos', icon: '📱', label: 'Dispositivos', badge: computed(() => dispositivosStore.totalPendentes || '') },
  { id: 'logs', icon: '📝', label: 'Logs' },
  { id: 'seguranca', icon: '🔐', label: 'Segurança' },
  { id: 'fanuc', icon: '🤖', label: 'FANUC Programas' },
  { id: 'relatorios', icon: '📊', label: 'Relatórios' },
  { id: 'dados', icon: '🗄️', label: 'Dados' },
  { id: 'config', icon: '⚙️', label: 'Configurações' },
]

const secaoTitulo = computed(() => {
  const all = [...navPrincipal, ...navProducao, ...navSistema]
  const item = all.find(n => n.id === secaoAtiva.value)
  return item?.label || 'Dashboard'
})

// ===== DADOS REAIS DOS STORES =====
const stats = computed(() => ({
  producaoHoje: producaoStore.producaoHoje || 0,
  ativos: dispositivosStore.dispositivosAutorizados?.filter(d => {
    const diff = Date.now() - (d.ultimoAcesso || 0)
    return diff < 5 * 60 * 1000
  }).length || 0,
  totalOperarios: equipe.value.length || 0,
  eficiencia: producaoStore.metaPercentual || 0,
  alertas: pedidosStore.temPrioridadeAlta ? 1 : 0
}))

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
])

const equipe = ref([])
const producao = computed(() => ({
  boas: producaoStore.contadores?.boa || 0,
  defeitos: producaoStore.contadores?.defeito || 0,
  retrabalhos: producaoStore.contadores?.retrabalho || 0,
  paradas: producaoStore.contadores?.parada || 0,
  registros: producaoStore.registros || []
}))
const pedidos = computed(() => pedidosStore.pedidosPorPrioridade || [])
const chatMensagens = computed(() => chatStore.mensagensConversaAtiva || [])
const novaMensagem = ref('')
const dispositivos = computed(() => dispositivosStore.dispositivosAutorizados || [])
const solicitacoesDispositivo = computed(() => dispositivosStore.solicitacoesPendentes || [])
const logs = ref([])
const logsSeguranca = ref([])
const tentativasFalhas = ref([])
const programasTP = ref([])
const programaSelecionado = ref(null)
const calendarioDias = ref([])
const config = ref({ apiUrl: '', metaPadrao: 200, timeoutSessao: 12 })
const notificacoesNaoLidas = computed(() => dispositivosStore.totalPendentes || 0)

const getMesaStatus = (id) => mesasStatus.value.find(m => m.id === id)?.status || 'idle'
const selecionarMesa = (id) => console.log('Mesa selecionada:', id)
const formatarHora = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'}) : '—'
const logout = () => { auth.logout(); router.push('/login') }

// ===== AÇÕES =====
const enviarMensagem = async () => {
  if (!novaMensagem.value.trim()) return
  await chatStore.enviarMensagem('geral', novaMensagem.value, auth.user.id, auth.user.nome)
  novaMensagem.value = ''
}

const concluirPedido = async (id) => {
  await pedidosStore.concluirPedido(id, auth.user.id)
}

const aprovarDispositivo = async (s) => {
  await dispositivosStore.autorizarDispositivo(s.usuarioId, s.info, auth.user.nome)
}

const rejeitarDispositivo = async (s) => {
  dispositivosStore.solicitacoesPendentes = dispositivosStore.solicitacoesPendentes.filter(x => x.id !== s.id)
}

const revogarDispositivo = async (deviceId) => {
  if (confirm('Revogar acesso deste dispositivo?')) {
    await dispositivosStore.removerAutorizacao(deviceId)
  }
}

const editarUsuario = (u) => console.log('Editar:', u)
const removerUsuario = (u) => console.log('Remover:', u)
const gerarRelatorio = (tipo) => console.log('Relatório:', tipo)
const exportarLogs = () => console.log('Exportar logs')
const exportarTodosDados = () => console.log('Exportar tudo')
const limparDados = () => console.log('Limpar dados')
const salvarConfig = () => console.log('Salvar config')
const processarArquivoTP = (e) => console.log('Arquivo TP:', e.target.files[0])
const verPrograma = (p) => { programaSelecionado.value = p }
const compararPrograma = (p) => console.log('Comparar:', p)
const verDia = (d) => console.log('Dia:', d)

onMounted(async () => {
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

if (s.includes(oldScript)) {
  s = s.replace(oldScript, newScript);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: stores conectados');
} else {
  console.log('SCRIPT NAO ACHOU - verificando...');
  const i = s.indexOf('const stats = ref({ producaoHoje: 145');
  console.log('idx stats:', i);
}
