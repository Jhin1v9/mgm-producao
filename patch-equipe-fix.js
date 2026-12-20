
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Corrigir equipe.push pra equipe.value.push
const oldPush = `equipe.length = 0
    equipe.push(...usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    })))
    console.log('[WS] equipe populado:', equipe.length)`;

const newPush = `equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
    console.log('[WS] equipe populado:', equipe.value.length)`;

if (s.includes(oldPush)) {
  s = s.replace(oldPush, newPush);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: equipe.value = usuarios.map()');
} else {
  console.log('Padrao exato nao achado, tentando regex...');
  // Regex mais flexivel
  const regex = /equipe\.length\s*=\s*0\s*\n\s*equipe\.push\(\.\.\.usuarios\.map\(u\s*=>\s*\(\{\s*\.\.\.u,[\s\S]*?\}\)\)\)/;
  if (regex.test(s)) {
    s = s.replace(regex, `equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))`);
    fs.writeFileSync(f, s);
    console.log('PATCH OK (regex): equipe.value');
  } else {
    console.log('Regex tambem falhou');
  }
}
