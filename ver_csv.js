const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/index.html', 'utf8');
const i = s.indexOf('let csv=');
if(i !== -1){
  console.log('Encontrado em:', i);
  console.log('Trecho:', JSON.stringify(s.slice(i, i+500)));
} else {
  console.log('Não encontrado');
  // Procurar exportarRelatorioCSV
  const j = s.indexOf('exportarRelatorioCSV');
  console.log('exportarRelatorioCSV em:', j);
  if(j !== -1){
    console.log('Trecho:', JSON.stringify(s.slice(j, j+800)));
  }
}
