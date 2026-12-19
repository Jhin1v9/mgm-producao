const fs = require('fs');
const s = fs.readFileSync('C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html', 'utf8');
const linhas = s.split('\n');
console.log('Total de linhas:', linhas.length);
for(let i=1678; i<=1684; i++){
  if(linhas[i] !== undefined){
    console.log('Linha ' + (i+1) + ': ' + JSON.stringify(linhas[i]));
  }
}
