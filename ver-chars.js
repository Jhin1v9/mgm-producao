const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const linhas = s.split('\n');
const linha = linhas[1681];
console.log('Últimos 5 chars:', JSON.stringify(linha.slice(-5)));
console.log('Códigos dos últimos 5 chars:', [...linha.slice(-5)].map(c=>c.charCodeAt(0)));
