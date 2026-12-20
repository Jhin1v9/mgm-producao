
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Remover a duplicata - procurar as duas declaracoes
const first = s.indexOf('const equipe = ref([])');
const second = s.indexOf('const equipe = ref([])', first + 1);

if (second > -1) {
  console.log('Duplicata encontrada em:', second);
  console.log('Primeira em:', first);
  // Remover a segunda (que adicionei)
  s = s.slice(0, second) + s.slice(second + 'const equipe = ref([])\n'.length);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: duplicata removida');
} else {
  console.log('So uma declaracao, problema eh outro');
  // Ver o contexto da declaracao
  console.log(s.slice(first - 100, first + 100));
}
