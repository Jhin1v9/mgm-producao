
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Corrigir a string quebrada do CSV
const oldCsv = `let csv='Usuario;Matricula;Funcao;Boas;Defeitos;Retrabalhos;Paradas;Tempo Produtivo;Ritmo (pecas/hora);Tempo por Peca (min);Intervalos;Tempo Intervalos (min)"
';`;

const newCsv = `let csv='Usuario;Matricula;Funcao;Boas;Defeitos;Retrabalhos;Paradas;Tempo Produtivo;Ritmo (pecas/hora);Tempo por Peca (min);Intervalos;Tempo Intervalos (min)\\n';`;

if(s.includes(oldCsv)){
  s = s.replace(oldCsv, newCsv);
  console.log('PATCH OK: string CSV corrigida');
} else {
  console.log('PATCH: string não encontrada, tentando alternativa');
  // Tentar encontrar a versão quebrada
  const quebrada = s.indexOf("Tempo Intervalos (min)\"");
  if(quebrada !== -1){
    console.log('Encontrada versão quebrada na posição:', quebrada);
    console.log('Contexto:', JSON.stringify(s.slice(quebrada-50, quebrada+50)));
  }
}

fs.writeFileSync(file, s);
console.log('PATCH SINTAXE COMPLETO!');
