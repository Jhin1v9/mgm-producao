
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(f, 'utf8');
const antes = (s.match(/<FanucLogo :size="\d+"/g) || []).join(', ');
s = s.replace(/<FanucLogo :size="52"/g, '<FanucLogo :size="84"');
fs.writeFileSync(f, s);
console.log('antes:', antes, '| depois: 84');
