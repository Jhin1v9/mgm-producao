const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/index.html', 'utf8');
const linhas = s.split('\n');
console.log('Total de linhas:', linhas.length);
// Ver linhas próximas de 1681
for(let i=1675; i<=1690; i++){
  if(i < linhas.length){
    console.log('L' + (i+1) + ':', JSON.stringify(linhas[i].slice(0, 200)));
  }
}
