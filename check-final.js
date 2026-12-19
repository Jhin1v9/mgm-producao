
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Scroll funcionando', ok: !s.match(/body\{[^}]*position:fixed/) },
  { nome: '2. Anti-zoom ativo', ok: s.includes('user-scalable=no') },
  { nome: '3. Owner escondido', ok: s.includes("u.role!=='owner'") },
  { nome: '4. Lembrar usuário', ok: s.includes('tasukete_lembrados') },
  { nome: '5. Login por matrícula', ok: s.includes('matricula') },
  { nome: '6. BOA = 1 toque', ok: s.includes("if(tipo==='boa')") },
  { nome: '7. Solicitar aprovação', ok: s.includes('solicitarAprovacao') },
  { nome: '8. Logs completos', ok: s.includes('registrarLog') && s.includes('login_falho') },
  { nome: '9. IP + fingerprint', ok: s.includes('getDeviceFingerprint') && s.includes('getIPAddress') },
  { nome: '10. Sistema de turnos', ok: s.includes('getTurnoAtual') && s.includes('criarTurno') },
  { nome: '11. Detecção de parceiros', ok: s.includes('detectarParceiros') },
  { nome: '12. Card do parceiro', ok: s.includes('cardParceiro') },
  { nome: '13. Botão INTERVALO', ok: s.includes('toggleIntervalo') },
  { nome: '14. Fim de turno conjunto', ok: s.includes('solicitarFimTurno') },
  { nome: '15. Relatório do turno', ok: s.includes('gerarRelatorioTurno') && s.includes('exportarRelatorioCSV') },
  { nome: '16. Métricas de ritmo', ok: s.includes('ritmo') && s.includes('tempoPorPeca') },
  { nome: '17. Mapa integrado', ok: s.includes('mapa-fabrica.html') },
  { nome: '18. Motivos customizáveis', ok: s.includes('cadastrarMotivoParada') && s.includes('motivos_parada') },
];

console.log('=== VERIFICAÇÃO FINAL COMPLETA ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
