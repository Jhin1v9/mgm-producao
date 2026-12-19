const fs = require('fs');
const file = 'C:\\Users\\Abner\\Documents\\mgm-producao\\client\\index.html';
let s = fs.readFileSync(file, 'utf8');
const linhas = s.split('\n');

// Verificar se a linha 1682 (índice 1681) termina com aspas duplas
if(linhas[1681] && linhas[1681].endsWith('"')){
  console.log('Corrigindo linha 1682...');
  // Substituir a aspas dupla final por \n'
  linhas[1681] = linhas[1681].slice(0, -1) + "\\n';";
  // Remover a linha 1683 (índice 1682) que é o '; órfão
  linhas.splice(1682, 1);
  s = linhas.join('\n');
  fs.writeFileSync(file, s);
  console.log('PATCH OK: string CSV corrigida');
} else {
  console.log('Linha 1682 não termina com aspas duplas');
  console.log('Conteúdo:', JSON.stringify(linhas[1681]));
}
