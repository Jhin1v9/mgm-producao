
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Scroll restaurado (sem position:fixed)', ok: !s.includes('position:fixed') || !s.match(/body\{[^}]*position:fixed/) },
  { nome: '2. Anti-zoom mantido', ok: s.includes('user-scalable=no') },
  { nome: '3. Owner filtrado da lista', ok: s.includes("u.role!=='owner'") },
  { nome: '4. Lógica de lembrados', ok: s.includes('tasukete_lembrados') },
  { nome: '5. Botão X pra esquecer', ok: s.includes('esquecerUsuario') },
  { nome: '6. Função lembrarUsuario', ok: s.includes('lembrarUsuario') },
  { nome: '7. Lembrar no login', ok: s.includes('lembrarUsuario(user.id)') },
  { nome: '8. Login por matrícula', ok: s.includes('matricula') },
  { nome: '9. BOA = 1 toque', ok: s.includes("if(tipo==='boa')") },
  { nome: '10. Solicitar aprovação', ok: s.includes('solicitarAprovacao') },
  { nome: '11. Aprovar solicitação', ok: s.includes('aprovarSolicitacao') },
  { nome: '12. Store solicitacoes', ok: s.includes("createObjectStore('solicitacoes'") },
  { nome: '13. Store logs', ok: s.includes("createObjectStore('logs'") },
  { nome: '14. Função registrarLog', ok: s.includes('registrarLog') },
  { nome: '15. Tela de logs', ok: s.includes('v-logs') },
];

console.log('=== VERIFICAÇÃO COMPLETA ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
