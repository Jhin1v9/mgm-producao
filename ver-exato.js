const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const linhas = s.split('\n');
console.log('Linha 1682 (índice 1681):');
console.log(JSON.stringify(linhas[1681]));
console.log('Linha 1683 (índice 1682):');
console.log(JSON.stringify(linhas[1682]));
