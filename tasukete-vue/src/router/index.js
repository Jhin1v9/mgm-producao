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

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    next('/producao')
    return
  }

  next()
})

export default router