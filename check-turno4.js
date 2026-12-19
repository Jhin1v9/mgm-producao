
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Card do parceiro na UI', ok: s.includes('cardParceiro') && s.includes('parceiroNome') },
  { nome: '2. Botão INTERVALO', ok: s.includes('toggleIntervalo') && s.includes('INTERVALO') },
  { nome: '3. Função atualizarInfoParceiro()', ok: s.includes('function atualizarInfoParceiro') },
  { nome: '4. Função toggleIntervalo()', ok: s.includes('async function toggleIntervalo') },
  { nome: '5. Variável parceiroInfo', ok: s.includes('let parceiroInfo') },
  { nome: '6. Variável emIntervalo', ok: s.includes('let emIntervalo') },
  { nome: '7. startProducao com parceiro', ok: s.includes('await atualizarInfoParceiro()') },
  { nome: '8. Log de intervalo', ok: s.includes("registrarLog('intervalo'") },
];

console.log('=== VERIFICAÇÃO TURNO 4 ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
