
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue', 'utf8');

// Procurar TODAS as ocorrencias de 'equipe'
const matches = [];
let i = -1;
while ((i = s.indexOf('equipe', i + 1)) !== -1) {
  matches.push({idx: i, context: s.slice(Math.max(0,i-30), i+40).replace(/\n/g, ' ')});
}
console.log('Total ocorrencias de equipe:', matches.length);
matches.slice(0, 15).forEach(m => console.log(m.idx + ':', m.context));
