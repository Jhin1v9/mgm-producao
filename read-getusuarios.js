
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js', 'utf8');
const i = s.indexOf('async getUsuarios()');
if (i > -1) {
  console.log(s.slice(i, i + 800));
} else {
  console.log('NAO ACHOU getUsuarios');
}
