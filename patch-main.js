
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/main.js';
let s = fs.readFileSync(file, 'utf8');

const oldImport = `import App from './App.vue'`;
const newImport = `import App from './App.vue'
import './assets/animations.css'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH OK: import animations.css');
}

fs.writeFileSync(file, s);
console.log('PATCH MAIN COMPLETO!');
