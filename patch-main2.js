
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/main.js';
let s = fs.readFileSync(file, 'utf8');

const oldImport = `import './assets/animations.css'`;
const newImport = `import './assets/animations.css'
import './assets/melhorias.css'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH OK: import melhorias.css');
}

fs.writeFileSync(file, s);
console.log('PATCH MAIN COMPLETO!');
