
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue', 'utf8');

// Ver o responsive atual
const idxResp = s.indexOf('@media (max-width: 768px)');
console.log('idx responsive:', idxResp);
if (idxResp > -1) {
  console.log(s.slice(idxResp, idxResp + 400));
}

// Ver TDs da equipe
const idxTd = s.indexOf('table-avatar');
console.log('\nidx td:', idxTd);
if (idxTd > -1) {
  console.log(s.slice(idxTd - 200, idxTd + 400));
}
