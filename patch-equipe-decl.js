
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// Adicionar const equipe = ref([]) antes do onMounted
const anchor = `const carregando = ref(true)`;
if (s.includes(anchor) && !s.includes('const equipe = ref([])')) {
  s = s.replace(anchor, anchor + '\nconst equipe = ref([])');
  fs.writeFileSync(f, s);
  console.log('PATCH OK: const equipe = ref([]) adicionado');
} else if (s.includes('const equipe = ref([])')) {
  console.log('equipe ja declarado');
} else {
  console.log('anchor nao achado, tentando outro...');
  // Tentar antes do onMounted
  const onMountedIdx = s.indexOf('onMounted(async () => {');
  if (onMountedIdx > -1) {
    s = s.slice(0, onMountedIdx) + 'const equipe = ref([])\n\n' + s.slice(onMountedIdx);
    fs.writeFileSync(f, s);
    console.log('PATCH OK (antes onMounted): equipe declarado');
  }
}
