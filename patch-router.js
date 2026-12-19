
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/router/index.js';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import do Chat
const oldImport = `import Admin from '../views/Admin.vue'`;
const newImport = `import Admin from '../views/Admin.vue'
import Chat from '../views/Chat.vue'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import Chat');
}

// Adicionar rota do Chat
const oldRoute = `{ 
    path: '/admin', 
    name: 'Admin', 
    component: Admin,
    meta: { requiresAuth: true, requiresAdmin: true }
  },`;

const newRoute = `{ 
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
  },`;

if(s.includes(oldRoute)){
  s = s.replace(oldRoute, newRoute);
  console.log('PATCH 2 OK: rota Chat');
}

fs.writeFileSync(file, s);
console.log('PATCH ROUTER COMPLETO!');
