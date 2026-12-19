
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Tela de relatório', ok: s.includes('v-relatorio') && s.includes('relatorioContent') },
  { nome: '2. gerarRelatorioTurno()', ok: s.includes('async function gerarRelatorioTurno') },
  { nome: '3. mostrarRelatorio()', ok: s.includes('async function mostrarRelatorio') },
  { nome: '4. exportarRelatorioCSV()', ok: s.includes('async function exportarRelatorioCSV') },
  { nome: '5. Métricas: ritmo', ok: s.includes('ritmo') && s.includes('peças/hora') },
  { nome: '6. Métricas: tempo por peça', ok: s.includes('tempoPorPeca') },
  { nome: '7. Métricas: tempo produtivo', ok: s.includes('tempoProdutivoStr') },
  { nome: '8. Fim de turno mostra relatório', ok: s.includes('await mostrarRelatorio()') },
  { nome: '9. Botão VER RELATÓRIO', ok: s.includes('VER RELATÓRIO') },
  { nome: '10. Log de exportação', ok: s.includes("registrarLog('exportacao'") },
];

console.log('=== VERIFICAÇÃO TURNO 5 ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
