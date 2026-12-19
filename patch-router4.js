
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/router/index.js';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import
const oldImport = `import Calendario from '../views/Calendario.vue'`;
const newImport = `import Calendario from '../views/Calendario.vue'
import Dispositivos from '../views/Dispositivos.vue'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import');
}

// Adicionar rota
const oldRoute = `{ 
    path: '/calendario', 
    name: 'Calendario', 
    component: Calendario,
    meta: { requiresAuth: true, requiresAdmin: true }
  },`;

const newRoute = `{ 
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
  },`;

if(s.includes(oldRoute)){
  s = s.replace(oldRoute, newRoute);
  console.log('PATCH 2 OK: rota');
}

fs.writeFileSync(file, s);
console.log('PATCH ROUTER COMPLETO!');
