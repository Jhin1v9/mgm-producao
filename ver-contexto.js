const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const idx = s.indexOf('Tempo Intervalos (min)');
if(idx !== -1){
  console.log('Encontrado na posição:', idx);
  console.log('Contexto (100 chars antes e depois):');
  console.log(JSON.stringify(s.slice(idx-100, idx+100)));
}
