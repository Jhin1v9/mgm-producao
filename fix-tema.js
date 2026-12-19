
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/assets/melhorias.css';
let s = fs.readFileSync(file, 'utf8');

const start = s.indexOf('@media (prefers-color-scheme: dark)');
if (start !== -1) {
  // encontrar o fim do bloco (proxima chave fechada no nivel 0 apos o bloco)
  let depth = 0, end = -1;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '{') depth++;
    if (s[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end !== -1) {
    s = s.slice(0, start) + s.slice(end + 1);
    console.log('REMOVIDO: media query prefers-color-scheme (linha ~250)');
  }
} else {
  console.log('nao achou');
}

fs.writeFileSync(file, s);
console.log('OK!');
