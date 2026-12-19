const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const linhas = s.split('\n');
console.log('Linha 1683 (índice 1682):', JSON.stringify(linhas[1682]));
console.log('Linha 1684 (índice 1683):', JSON.stringify(linhas[1683]));
console.log('Linha 1685 (índice 1684):', JSON.stringify(linhas[1684]));
