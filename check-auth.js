
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(f, 'utf8');

// Procurar o checkSession
const idx = s.indexOf('async checkSession()');
if (idx > -1) {
  console.log('checkSession encontrado:');
  console.log(s.slice(idx, idx + 600));
} else {
  console.log('checkSession NAO encontrado');
}
