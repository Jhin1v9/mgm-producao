
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue', 'utf8');

// Ver declaracao de equipe
const decl = s.match(/const equipe\s*=\s*ref\(\[\]\)/);
console.log('declaracao equipe:', decl ? 'OK' : 'NAO ACHOU');

// Ver se tem outra declaracao
const allDecl = s.match(/equipe\s*=\s*ref/g);
console.log('todas declaracoes:', allDecl ? allDecl.join(', ') : 'nenhuma');

// Ver uso no template
const templateUse = s.match(/v-for="u in equipe"/g);
console.log('uso template:', templateUse ? templateUse.length : 0);

// Ver se tem algum v-if escondendo
const vif = s.indexOf('v-if="equipe.length === 0"');
console.log('v-if vazio:', vif > -1 ? 'existe' : 'nao');
