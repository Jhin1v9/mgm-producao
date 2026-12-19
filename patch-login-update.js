
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import do store de turnos
const oldImport = `import { useAuthStore } from '../stores/auth'`;
const newImport = `import { useAuthStore } from '../stores/auth'
import { useTurnosStore } from '../stores/turnos'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import turnos');
}

// Adicionar store de turnos
const oldAuth = `const auth = useAuthStore()`;
const newAuth = `const auth = useAuthStore()
const turnos = useTurnosStore()`;

if(s.includes(oldAuth)){
  s = s.replace(oldAuth, newAuth);
  console.log('PATCH 2 OK: store turnos');
}

// Atualizar fazerLogin para inicializar turno
const oldLogin = `const user = await auth.login(matricula.value)

    // Redirecionar baseado no role
    if (user.role === 'owner' || user.role === 'admin') {
      router.push('/workspace')
    } else {
      router.push('/producao')
    }`;

const newLogin = `const user = await auth.login(matricula.value)

    // Inicializar turno
    try {
      await turnos.inicializarTurno(user.id)
    } catch(e) {
      console.error('Erro ao inicializar turno:', e)
    }

    // Redirecionar baseado no role
    if (user.role === 'owner' || user.role === 'admin') {
      router.push('/workspace')
    } else {
      router.push('/producao')
    }`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('PATCH 3 OK: inicializar turno no login');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGIN UPDATE COMPLETO!');
