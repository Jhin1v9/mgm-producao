
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/router/index.js';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import do Pedidos
const oldImport = `import Chat from '../views/Chat.vue'`;
const newImport = `import Chat from '../views/Chat.vue'
import Pedidos from '../views/Pedidos.vue'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import Pedidos');
}

// Adicionar rota do Pedidos
const oldRoute = `{ 
    path: '/chat/:id?', 
    name: 'Chat', 
    component: Chat,
    meta: { requiresAuth: true }
  },`;

const newRoute = `{ 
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
  },`;

if(s.includes(oldRoute)){
  s = s.replace(oldRoute, newRoute);
  console.log('PATCH 2 OK: rota Pedidos');
}

fs.writeFileSync(file, s);
console.log('PATCH ROUTER COMPLETO!');
