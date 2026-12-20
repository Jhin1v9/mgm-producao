
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue', 'utf8');

// Ver ordem: equipe declarado antes ou depois do onMounted?
const idxEquipe = s.indexOf('const equipe = ref([])');
const idxOnMounted = s.indexOf('onMounted(async () => {');
const idxTemplate = s.indexOf('<template>');

console.log('idx template:', idxTemplate);
console.log('idx equipe:', idxEquipe);
console.log('idx onMounted:', idxOnMounted);
console.log('equipe antes do onMounted?', idxEquipe < idxOnMounted ? 'SIM' : 'NAO');

// Ver o que tem entre template e equipe
if (idxEquipe > idxTemplate) {
  console.log('equipe esta DEPOIS do template (no script)');
} else {
  console.log('equipe esta ANTES do template (estrano)');
}
