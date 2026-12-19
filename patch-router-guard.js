
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/router/index.js';
let s = fs.readFileSync(f, 'utf8');

const oldGuard = `router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  // Verificar se rota requer autenticação
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    next('/login')
    return
  }

  // Verificar se rota requer admin/owner
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    next('/producao')
    return
  }

  next()
})`;

const newGuard = `router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  // Restaurar sessão salva antes de verificar guards
  if (!auth.isLoggedIn) {
    await auth.checkSession()
  }

  // Verificar se rota requer autenticação
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    next('/login')
    return
  }

  // Verificar se rota requer admin/owner
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    next('/producao')
    return
  }

  next()
})`;

if (s.includes(oldGuard)) {
  s = s.replace(oldGuard, newGuard);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: router guard com await checkSession');
} else {
  console.log('GUARD NAO ACHOU');
}
