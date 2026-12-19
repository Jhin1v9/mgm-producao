
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/router/index.js';
let s = fs.readFileSync(file, 'utf8');

// Adicionar imports
const oldImport = `import Pedidos from '../views/Pedidos.vue'`;
const newImport = `import Pedidos from '../views/Pedidos.vue'
import Relatorio from '../views/Relatorio.vue'
import Calendario from '../views/Calendario.vue'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: imports');
}

// Adicionar rotas
const oldRoute = `{ 
    path: '/pedidos', 
    name: 'Pedidos', 
    component: Pedidos,
    meta: { requiresAuth: true }
  },`;

const newRoute = `{ 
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
  },`;

if(s.includes(oldRoute)){
  s = s.replace(oldRoute, newRoute);
  console.log('PATCH 2 OK: rotas');
}

fs.writeFileSync(file, s);
console.log('PATCH ROUTER COMPLETO!');
