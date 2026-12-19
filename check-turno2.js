
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. getDeviceFingerprint()', ok: s.includes('function getDeviceFingerprint') },
  { nome: '2. getIPAddress()', ok: s.includes('function getIPAddress') },
  { nome: '3. Log login falho (não encontrado)', ok: s.includes('login_falho') && s.includes('Matrícula não encontrada') },
  { nome: '4. Log login falho (desativado)', ok: s.includes('Usuário desativado') && s.includes('login_falho') },
  { nome: '5. Log login com device info', ok: s.includes('deviceFingerprint') && s.includes("registrarLog('login'") },
  { nome: '6. Log logout com duração', ok: s.includes('duracaoMin') && s.includes('duracaoStr') },
  { nome: '7. renderLogs com IP', ok: s.includes('l.dados.ip') },
  { nome: '8. renderLogs com badge colorido', ok: s.includes('badgeColor') },
];

console.log('=== VERIFICAÇÃO TURNO 2 ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
