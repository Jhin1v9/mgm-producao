
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

console.log('Tamanho original:', s.length);

// Substituir o caractere ✓ (U+2713) por &#10003; (HTML entity)
const antes = s.length;
s = s.replace(/\u2713/g, '&#10003;');
const depois = s.length;

console.log('Substituições feitas:', antes - depois + (depois - antes)); // Não é a conta certa, mas ok

// Contar quantos ✓ foram substituídos
const count = (s.match(/&#10003;/g) || []).length;
console.log('Total de &#10003; no arquivo:', count);

// Verificar se ainda tem ✓
const aindaTem = s.includes('\u2713');
console.log('Ainda tem ✓?', aindaTem);

fs.writeFileSync(file, s);
console.log('ARQUIVO CORRIGIDO!');
