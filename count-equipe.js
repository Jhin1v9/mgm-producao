
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue', 'utf8');

// Contar quantas vezes 'equipe' aparece como declaracao
const decls = s.match(/const equipe\s*=/g);
console.log('Declaracoes de equipe:', decls ? decls.length : 0);

// Ver se tem import de equipe
const imports = s.match(/import.*equipe.*from/g);
console.log('Imports de equipe:', imports ? imports.length : 0);

// Ver contexto de cada declaracao
let idx = -1;
let count = 0;
while ((idx = s.indexOf('equipe =', idx + 1)) !== -1 && count < 5) {
  console.log('---', idx, ':', s.slice(Math.max(0,idx-40), idx+40).replace(/\n/g, ' '));
  count++;
}
