
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Corrigir o onMounted que usa equipe.push() em vez de equipe.value =
const oldMounted = `onMounted(async () => {
  console.log('[WS] onMounted iniciando')

  // Equipe
  try {
    const usuarios = await auth.getUsuarios()
    console.log('[WS] usuarios:', usuarios.length, usuarios.map(u=>u.nome).join(', '))
    equipe.length = 0
    equipe.push(...usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    })))
  } catch(e) {
    console.error('[WS] equipe erro:', e.message, e)
  }`;

const newMounted = `onMounted(async () => {
  console.log('[WS] onMounted iniciando')

  // Equipe
  try {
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

if (s.includes(oldMounted)) {
  s = s.replace(oldMounted, newMounted);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: equipe.value = usuarios.map()');
} else {
  console.log('onMounted com equipe.push nao achado');
  // Tentar encontrar a versão atual
  const idx = s.indexOf('equipe.push');
  if (idx > -1) {
    console.log('equipe.push encontrado em:', idx);
    console.log(s.slice(idx-200, idx+200));
  }
}
