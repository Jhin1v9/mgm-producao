
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

console.log('Tamanho original:', s.length);

// Substituir o caractere ✓ (U+2713) por &#10003; (HTML entity)
const regex = /\u2713/g;
const matches = s.match(regex);
console.log('Encontrados ✓:', matches ? matches.length : 0);

s = s.replace(regex, '&#10003;');

// Verificar se ainda tem
const aindaTem = s.includes('\u2713');
console.log('Ainda tem ✓?', aindaTem);

fs.writeFileSync(file, s);
console.log('ARQUIVO CORRIGIDO!');
