
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Remover 'const equipe = reactive([])' - deixar so o ref que adicionei
const oldReactive = `const equipe = reactive([])`;
if (s.includes(oldReactive)) {
  s = s.replace(oldReactive, '');
  fs.writeFileSync(f, s);
  console.log('PATCH OK: reactive removido, so ref permanece');
} else {
  console.log('reactive nao achado');
}
