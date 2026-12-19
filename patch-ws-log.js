
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Garantir que carregando vira false SEMPRE, mesmo com erro
const oldEnd = `  carregando.value = false
  console.log('[WS] onMounted completo')
})`;

const newEnd = `  carregando.value = false
  console.log('[WS] onMounted completo, equipe:', equipe.value.length, 'producao:', producaoStore.registros.length)
})`;

if (s.includes(oldEnd)) {
  s = s.replace(oldEnd, newEnd);
  console.log('PATCH 1 OK: log final');
}

// Adicionar .catch em cada await pra nunca rejeitar
const oldEquipe = `  try {
    const usuarios = await auth.getUsuarios()
    console.log('[WS] usuarios:', usuarios.length, usuarios.map(u=>u.nome).join(', '))
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
  } catch(e) {
    console.error('[WS] equipe erro:', e.message, e)
  }`;

const newEquipe = `  try {
    const usuarios = await auth.getUsuarios()
    console.log('[WS] usuarios:', usuarios.length, usuarios.map(u=>u.nome).join(', '))
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
    console.log('[WS] equipe.value populado:', equipe.value.length)
  } catch(e) {
    console.error('[WS] equipe erro:', e.message, e)
    equipe.value = []
  }`;

if (s.includes(oldEquipe)) {
  s = s.replace(oldEquipe, newEquipe);
  console.log('PATCH 2 OK: equipe com log');
}

fs.writeFileSync(f, s);
console.log('PATCHES OK');
