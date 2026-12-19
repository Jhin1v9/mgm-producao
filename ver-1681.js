const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const linhas = s.split('\n');
console.log('Linha 1680:', JSON.stringify(linhas[1679]));
console.log('Linha 1681:', JSON.stringify(linhas[1680]));
console.log('Linha 1682:', JSON.stringify(linhas[1681]));
console.log('Linha 1683:', JSON.stringify(linhas[1682]));
console.log('Linha 1684:', JSON.stringify(linhas[1683]));
