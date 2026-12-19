
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

// O problema: string do CSV quebrada em duas linhas
// Antes: let csv='Usuario;...min)"
// ';"
// Depois: let csv='Usuario;...min)\\n';

const oldCsv = `let csv='Usuario;Matricula;Funcao;Boas;Defeitos;Retrabalhos;Paradas;Tempo Produtivo;Ritmo (pecas/hora);Tempo por Peca (min);Intervalos;Tempo Intervalos (min)"
';"`;

const newCsv = `let csv='Usuario;Matricula;Funcao;Boas;Defeitos;Retrabalhos;Paradas;Tempo Produtivo;Ritmo (pecas/hora);Tempo por Peca (min);Intervalos;Tempo Intervalos (min)\\n';`;

if(s.includes(oldCsv)){
  s = s.replace(oldCsv, newCsv);
  console.log('PATCH 1 OK: CSV header corrigido');
} else {
  console.log('PATCH 1: padrão não encontrado, tentando alternativa...');
  // Tentar encontrar por partes
  const idx = s.indexOf("let csv='Usuario;Matricula");
  if(idx !== -1){
    console.log('Encontrado em idx:', idx);
    console.log('Trecho:', JSON.stringify(s.slice(idx, idx+300)));
  }
}

// Corrigir também a linha do for que pode ter o mesmo problema
const oldFor = `csv+=u.nome+';'+u.matricula+';'+u.role+';'+u.boas+';'+u.defeitos+';'+u.retrabalhos+';'+u.paradas+';'+u.tempoProdutivoStr+';'+u.ritmo+';'+u.tempoPorPeca+';'+u.intervalos+';'+u.tempoIntervalosMin+'"
';`;

const newFor = `csv+=u.nome+';'+u.matricula+';'+u.role+';'+u.boas+';'+u.defeitos+';'+u.retrabalhos+';'+u.paradas+';'+u.tempoProdutivoStr+';'+u.ritmo+';'+u.tempoPorPeca+';'+u.intervalos+';'+u.tempoIntervalosMin+'\\n';`;

if(s.includes(oldFor)){
  s = s.replace(oldFor, newFor);
  console.log('PATCH 2 OK: CSV row corrigido');
}

// Corrigir a linha final do CSV também
const oldEnd = `csv+='\\nMESA;'+rel.mesa.nome+';Total;'+rel.mesa.total+';Meta;'+rel.mesa.meta+';'+rel.mesa.pct+'%\\n';`;

if(s.includes(oldEnd)){
  console.log('PATCH 3: CSV end já OK');
}

fs.writeFileSync(file, s);
console.log('PATCH FIX CSV COMPLETO!');
