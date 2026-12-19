
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Importar Lucide icons
const oldImport = `import ThemeToggle from '../components/ThemeToggle.vue'`;
const newImport = `import ThemeToggle from '../components/ThemeToggle.vue'
import { 
  LayoutDashboard, Factory, Users, Package, ClipboardList, MessageSquare, 
  Calendar, Smartphone, ScrollText, ShieldCheck, Bot, BarChart3, Database, 
  Settings, LogOut, Bell, Menu, Plus, Edit2, Trash2, Check, X, Download, Upload
} from 'lucide-vue-next'`;

if (s.includes(oldImport) && !s.includes('lucide-vue-next')) {
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import Lucide');
}

// 2) Trocar nav items - remover emoji, usar componentes Lucide
const oldNavPrincipal = `const navPrincipal = [
  { id: 'visao', icon: '📊', label: 'Visão Geral' },
  { id: 'mapa', icon: '🏭', label: 'Mapa da Fábrica' },
  { id: 'equipe', icon: '👥', label: 'Equipe' },
]`;

const newNavPrincipal = `const navPrincipal = [
  { id: 'visao', icon: LayoutDashboard, label: 'Visão Geral' },
  { id: 'mapa', icon: Factory, label: 'Mapa da Fábrica' },
  { id: 'equipe', icon: Users, label: 'Equipe' },
]`;

if (s.includes(oldNavPrincipal)) {
  s = s.replace(oldNavPrincipal, newNavPrincipal);
  console.log('PATCH 2 OK: navPrincipal Lucide');
}

const oldNavProducao = `const navProducao = [
  { id: 'producao', icon: '📦', label: 'Produção' },
  { id: 'pedidos', icon: '📋', label: 'Pedidos', badge: computed(() => pedidosStore.totalPendentes || '') },
  { id: 'chat', icon: '💬', label: 'Chat' },
  { id: 'calendario', icon: '📅', label: 'Calendário' },
]`;

const newNavProducao = `const navProducao = [
  { id: 'producao', icon: Package, label: 'Produção' },
  { id: 'pedidos', icon: ClipboardList, label: 'Pedidos', badge: computed(() => pedidosStore.totalPendentes || '') },
  { id: 'chat', icon: MessageSquare, label: 'Chat' },
  { id: 'calendario', icon: Calendar, label: 'Calendário' },
]`;

if (s.includes(oldNavProducao)) {
  s = s.replace(oldNavProducao, newNavProducao);
  console.log('PATCH 3 OK: navProducao Lucide');
}

const oldNavSistema = `const navSistema = [
  { id: 'dispositivos', icon: '📱', label: 'Dispositivos', badge: computed(() => dispositivosStore.totalPendentes || '') },
  { id: 'logs', icon: '📝', label: 'Logs' },
  { id: 'seguranca', icon: '🔐', label: 'Segurança' },
  { id: 'fanuc', icon: '🤖', label: 'FANUC Programas' },
  { id: 'relatorios', icon: '📊', label: 'Relatórios' },
  { id: 'dados', icon: '🗄️', label: 'Dados' },
  { id: 'config', icon: '⚙️', label: 'Configurações' },
]`;

const newNavSistema = `const navSistema = [
  { id: 'dispositivos', icon: Smartphone, label: 'Dispositivos', badge: computed(() => dispositivosStore.totalPendentes || '') },
  { id: 'logs', icon: ScrollText, label: 'Logs' },
  { id: 'seguranca', icon: ShieldCheck, label: 'Segurança' },
  { id: 'fanuc', icon: Bot, label: 'FANUC Programas' },
  { id: 'relatorios', icon: BarChart3, label: 'Relatórios' },
  { id: 'dados', icon: Database, label: 'Dados' },
  { id: 'config', icon: Settings, label: 'Configurações' },
]`;

if (s.includes(oldNavSistema)) {
  s = s.replace(oldNavSistema, newNavSistema);
  console.log('PATCH 4 OK: navSistema Lucide');
}

// 3) Atualizar template pra usar <component :is="item.icon">
const oldTemplate = `<span class="nav-icon">{{ item.icon }}</span>`;
const newTemplate = `<component :is="item.icon" :size="20" class="nav-icon" />`;

if (s.includes(oldTemplate)) {
  s = s.replace(oldTemplate, newTemplate);
  console.log('PATCH 5 OK: template nav-icon');
}

// 4) Trocar botões de ação
const oldBtnLogout = `<button @click="logout" class="btn-logout" title="Sair">🚪</button>`;
const newBtnLogout = `<button @click="logout" class="btn-logout" title="Sair"><LogOut :size="20" /></button>`;

if (s.includes(oldBtnLogout)) {
  s = s.replace(oldBtnLogout, newBtnLogout);
  console.log('PATCH 6 OK: logout Lucide');
}

const oldBtnMenu = `<button @click="sidebarOpen = !sidebarOpen" class="btn-menu">☰</button>`;
const newBtnMenu = `<button @click="sidebarOpen = !sidebarOpen" class="btn-menu"><Menu :size="24" /></button>`;

if (s.includes(oldBtnMenu)) {
  s = s.replace(oldBtnMenu, newBtnMenu);
  console.log('PATCH 7 OK: menu Lucide');
}

const oldBtnBell = `<button class="icon-btn" @click="mostrarNotificacoes = true" title="Notificações">
            🔔<span v-if="notificacoesNaoLidas" class="dot"></span>
          </button>`;
const newBtnBell = `<button class="icon-btn" @click="mostrarNotificacoes = true" title="Notificações">
            <Bell :size="22" /><span v-if="notificacoesNaoLidas" class="dot"></span>
          </button>`;

if (s.includes(oldBtnBell)) {
  s = s.replace(oldBtnBell, newBtnBell);
  console.log('PATCH 8 OK: bell Lucide');
}

const oldBtnPlus = `<button @click="mostrarAddUsuario = true" class="btn-primary-sm">+ Novo</button>`;
const newBtnPlus = `<button @click="mostrarAddUsuario = true" class="btn-primary-sm"><Plus :size="16" /> Novo</button>`;

if (s.includes(oldBtnPlus)) {
  s = s.replace(oldBtnPlus, newBtnPlus);
  console.log('PATCH 9 OK: plus Lucide');
}

const oldBtnEdit = `<button @click="editarUsuario(u)" class="btn-icon">✏️</button>`;
const newBtnEdit = `<button @click="editarUsuario(u)" class="btn-icon"><Edit2 :size="16" /></button>`;

if (s.includes(oldBtnEdit)) {
  s = s.replace(oldBtnEdit, newBtnEdit);
  console.log('PATCH 10 OK: edit Lucide');
}

const oldBtnTrash = `<button @click="removerUsuario(u)" class="btn-icon danger">🗑️</button>`;
const newBtnTrash = `<button @click="removerUsuario(u)" class="btn-icon danger"><Trash2 :size="16" /></button>`;

if (s.includes(oldBtnTrash)) {
  s = s.replace(oldBtnTrash, newBtnTrash);
  console.log('PATCH 11 OK: trash Lucide');
}

const oldBtnCheck = `<button @click="concluirPedido(p.id)" class="btn-sm">Concluir</button>`;
const newBtnCheck = `<button @click="concluirPedido(p.id)" class="btn-sm"><Check :size="14" /> Concluir</button>`;

if (s.includes(oldBtnCheck)) {
  s = s.replace(oldBtnCheck, newBtnCheck);
  console.log('PATCH 12 OK: check Lucide');
}

const oldBtnAprovar = `<button @click="aprovarDispositivo(s)" class="btn-sm green">Aprovar</button>`;
const newBtnAprovar = `<button @click="aprovarDispositivo(s)" class="btn-sm green"><Check :size="14" /> Aprovar</button>`;

if (s.includes(oldBtnAprovar)) {
  s = s.replace(oldBtnAprovar, newBtnAprovar);
  console.log('PATCH 13 OK: aprovar Lucide');
}

const oldBtnRejeitar = `<button @click="rejeitarDispositivo(s)" class="btn-sm red">Rejeitar</button>`;
const newBtnRejeitar = `<button @click="rejeitarDispositivo(s)" class="btn-sm red"><X :size="14" /> Rejeitar</button>`;

if (s.includes(oldBtnRejeitar)) {
  s = s.replace(oldBtnRejeitar, newBtnRejeitar);
  console.log('PATCH 14 OK: rejeitar Lucide');
}

const oldBtnRevogar = `<button @click="revogarDispositivo(d.deviceId)" class="btn-icon danger">🗑️</button>`;
const newBtnRevogar = `<button @click="revogarDispositivo(d.deviceId)" class="btn-icon danger"><Trash2 :size="16" /></button>`;

if (s.includes(oldBtnRevogar)) {
  s = s.replace(oldBtnRevogar, newBtnRevogar);
  console.log('PATCH 15 OK: revogar Lucide');
}

// 5) Trocar ícones de ação nos dados
const oldFeedIcons = `const atividadeRecente = ref([
  { tipo: 'boa', icon: '✅', texto: 'Felipe registrou BOA em CONTAINER', hora: '10:23' },
  { tipo: 'login', icon: '👤', texto: 'Léo entrou no turno', hora: '10:15' },
  { tipo: 'parada', icon: '⚠️', texto: 'Parada em MGM-2 (fio enrolou)', hora: '09:48' },
])`;

const newFeedIcons = `const atividadeRecente = ref([
  { tipo: 'boa', icon: Check, texto: 'Felipe registrou BOA em CONTAINER', hora: '10:23' },
  { tipo: 'login', icon: Users, texto: 'Léo entrou no turno', hora: '10:15' },
  { tipo: 'parada', icon: ShieldCheck, texto: 'Parada em MGM-2 (fio enrolou)', hora: '09:48' },
])`;

if (s.includes(oldFeedIcons)) {
  s = s.replace(oldFeedIcons, newFeedIcons);
  console.log('PATCH 16 OK: feed icons Lucide');
}

// 6) Trocar template do feed icon
const oldFeedTemplate = `<span class="feed-icon" :class="item.tipo">{{ item.icon }}</span>`;
const newFeedTemplate = `<component :is="item.icon" :size="18" class="feed-icon" :class="item.tipo" />`;

if (s.includes(oldFeedTemplate)) {
  s = s.replace(oldFeedTemplate, newFeedTemplate);
  console.log('PATCH 17 OK: feed template Lucide');
}

// 7) Trocar botões de relatórios
const oldBtnRel = `<button @click="gerarRelatorio('diario')" class="btn-relatorio">📊 Diário</button>`;
const newBtnRel = `<button @click="gerarRelatorio('diario')" class="btn-relatorio"><BarChart3 :size="20" /> Diário</button>`;

if (s.includes(oldBtnRel)) {
  s = s.replace(oldBtnRel, newBtnRel);
  console.log('PATCH 18 OK: relatorio Lucide');
}

const oldBtnRel2 = `<button @click="gerarRelatorio('semanal')" class="btn-relatorio">📈 Semanal</button>`;
const newBtnRel2 = `<button @click="gerarRelatorio('semanal')" class="btn-relatorio"><BarChart3 :size="20" /> Semanal</button>`;

if (s.includes(oldBtnRel2)) {
  s = s.replace(oldBtnRel2, newBtnRel2);
  console.log('PATCH 19 OK: relatorio2 Lucide');
}

const oldBtnRel3 = `<button @click="gerarRelatorio('mensal')" class="btn-relatorio">📉 Mensal</button>`;
const newBtnRel3 = `<button @click="gerarRelatorio('mensal')" class="btn-relatorio"><BarChart3 :size="20" /> Mensal</button>`;

if (s.includes(oldBtnRel3)) {
  s = s.replace(oldBtnRel3, newBtnRel3);
  console.log('PATCH 20 OK: relatorio3 Lucide');
}

const oldBtnRel4 = `<button @click="gerarRelatorio('custom')" class="btn-relatorio">⚙️ Personalizado</button>`;
const newBtnRel4 = `<button @click="gerarRelatorio('custom')" class="btn-relatorio"><Settings :size="20" /> Personalizado</button>`;

if (s.includes(oldBtnRel4)) {
  s = s.replace(oldBtnRel4, newBtnRel4);
  console.log('PATCH 21 OK: relatorio4 Lucide');
}

// 8) Trocar botões de dados
const oldBtnExport = `<button @click="exportarTodosDados" class="btn-primary">📥 Exportar Todos os Dados</button>`;
const newBtnExport = `<button @click="exportarTodosDados" class="btn-primary"><Download :size="18" /> Exportar Todos os Dados</button>`;

if (s.includes(oldBtnExport)) {
  s = s.replace(oldBtnExport, newBtnExport);
  console.log('PATCH 22 OK: export Lucide');
}

const oldBtnImport = `<button @click="mostrarImport = true" class="btn-secondary">📤 Importar Dados</button>`;
const newBtnImport = `<button @click="mostrarImport = true" class="btn-secondary"><Upload :size="18" /> Importar Dados</button>`;

if (s.includes(oldBtnImport)) {
  s = s.replace(oldBtnImport, newBtnImport);
  console.log('PATCH 23 OK: import Lucide');
}

const oldBtnClear = `<button @click="limparDados" class="btn-danger">🗑️ Limpar Dados Locais</button>`;
const newBtnClear = `<button @click="limparDados" class="btn-danger"><Trash2 :size="18" /> Limpar Dados Locais</button>`;

if (s.includes(oldBtnClear)) {
  s = s.replace(oldBtnClear, newBtnClear);
  console.log('PATCH 24 OK: clear Lucide');
}

// 9) Trocar botão de exportar logs
const oldBtnExportLogs = `<button @click="exportarLogs" class="btn-sm">Exportar CSV</button>`;
const newBtnExportLogs = `<button @click="exportarLogs" class="btn-sm"><Download :size="14" /> CSV</button>`;

if (s.includes(oldBtnExportLogs)) {
  s = s.replace(oldBtnExportLogs, newBtnExportLogs);
  console.log('PATCH 25 OK: export logs Lucide');
}

fs.writeFileSync(f, s);
console.log('PATCHES LUCIDE OK');
