
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/dispositivos.js';
let s = fs.readFileSync(f, 'utf8');

// Procurar a query que da 406
const idx = s.indexOf('verificarAutorizacao');
if (idx > -1) {
  console.log('verificarAutorizacao:');
  console.log(s.slice(idx, idx + 800));
}
