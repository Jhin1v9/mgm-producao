
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Ver o estado atual dos dados e onMounted
const idxStats = s.indexOf('const stats = ref({ producaoHoje: 145');
const idxMounted = s.indexOf('onMounted(async () => {');
console.log('idx stats mock:', idxStats);
console.log('idx onMounted:', idxMounted);

if (idxStats > -1) {
  console.log('Stats mock AINDA EXISTE:');
  console.log(s.slice(idxStats, idxStats + 200));
}

if (idxMounted > -1) {
  console.log('onMounted:');
  console.log(s.slice(idxMounted, idxMounted + 300));
}
