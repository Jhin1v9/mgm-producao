import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// Views
import Login from '../views/Login.vue'
import Producao from '../views/Producao.vue'
import Workspace from '../views/Workspace.vue'
import Admin from '../views/Admin.vue'
import Chat from '../views/Chat.vue'
import Pedidos from '../views/Pedidos.vue'
import Relatorio from '../views/Relatorio.vue'
import Calendario from '../views/Calendario.vue'
import Dispositivos from '../views/Dispositivos.vue'
import OperarioView from '../views/OperarioView.vue'
import CadastroView from '../views/CadastroView.vue'
import MapaView from '../views/MapaView.vue'
import BugsView from '../views/BugsView.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { 
    path: '/producao', 
    name: 'Producao', 
    component: Producao,
    meta: { requiresAuth: true }
  },
  { 
    path: '/workspace', 
    name: 'Workspace', 
    component: Workspace,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  { 
    path: '/admin', 
    name: 'Admin', 
    component: Admin,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  { 
    path: '/chat/:id?', 
    name: 'Chat', 
    component: Chat,
    meta: { requiresAuth: true }
  },
  { 
    path: '/pedidos', 
    name: 'Pedidos', 
    component: Pedidos,
    meta: { requiresAuth: true }
  },
  { 
    path: '/relatorio', 
    name: 'Relatorio', 
    component: Relatorio,
    meta: { requiresAuth: true }
  },
  { 
    path: '/calendario', 
    name: 'Calendario', 
    component: Calendario,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  { 
    path: '/cadastro', 
    name: 'Cadastro', 
    component: CadastroView,
    meta: { public: true }
  },
  { 
    path: '/operario', 
    name: 'Operario', 
    component: OperarioView,
    meta: { requiresAuth: true, requiresOperario: true }
  },
  { 
    path: '/dispositivos', 
    name: 'Dispositivos', 
    component: Dispositivos,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard de navegação — restaura sessão ANTES de verificar permissões
router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  // Restaura sessão salva antes de qualquer verificação (evita bounce login↔workspace)
  if (!auth.user) {
    try { await auth.checkSession() } catch (e) { /* sessão inválida, segue */ }
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    next('/login')
    return
  }

  // Redirecionar operário pra tela de operário
  if (auth.isLoggedIn && auth.user?.role === 'operario') {
    if (to.path === '/workspace' || to.path === '/admin' || to.path === '/producao') {
      next('/operario')
      return
    }
  }

  // Redirecionar admin/owner pro workspace se tentar acessar /operario
  if (to.meta.requiresOperario && auth.user?.role !== 'operario') {
    next('/workspace')
    return
  }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    next('/producao')
    return
  }

  next()
})

export default router




