
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Login por matrícula', ok: s.includes('matricula') },
  { nome: '2. Bem-vindo personalizado', ok: s.includes('Bem-vindo') },
  { nome: '3. BOA = 1 toque (sem foto)', ok: s.includes("if(tipo==='boa')") },
  { nome: '4. Solicitar aprovação (função)', ok: s.includes('function solicitarAprovacao') },
  { nome: '5. Aprovar solicitação (função)', ok: s.includes('function aprovarSolicitacao') },
  { nome: '6. Rejeitar solicitação (função)', ok: s.includes('function rejeitarSolicitacao') },
  { nome: '7. Usuário Owner (role owner)', ok: s.includes("role:'owner'") },
  { nome: '8. Store solicitacoes no IndexedDB', ok: s.includes("createObjectStore('solicitacoes'") },
  { nome: '9. Botão solicitar aprovação na UI', ok: s.includes('SOLICITAR APROVAÇÃO') },
  { nome: '10. Render admin solicitações', ok: s.includes('function renderAdminSolicitacoes') },
  { nome: '11. Mobile-first (anti-zoom)', ok: s.includes('user-scalable=no') },
  { nome: '12. Normalização de matrícula', ok: s.includes("replace(/^0+/, '')") },
];

console.log('=== VERIFICAÇÃO DE INTEGRIDADE ===');
let okCount = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) okCount++;
}
console.log('=== ' + okCount + '/' + checks.length + ' OK ===');
