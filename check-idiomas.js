
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Seletor de idiomas (bandeiras)', ok: s.includes('langSelector') && s.includes('setLang') },
  { nome: '2. Bandeira do Brasil', ok: s.includes('#009C3B') && s.includes('#FFDF00') },
  { nome: '3. Bandeira da Espanha', ok: s.includes('#AA151B') && s.includes('#F1BF00') },
  { nome: '4. Bandeira da Catalunha', ok: s.includes('#FCDD09') && s.includes('#DA121A') },
  { nome: '5. Sistema i18n (3 idiomas)', ok: s.includes('i18n') && s.includes('pt:') && s.includes('es:') && s.includes('ca:') },
  { nome: '6. Função t() de tradução', ok: s.includes('function t(key)') },
  { nome: '7. Função setLang()', ok: s.includes('function setLang(lang)') },
  { nome: '8. Mensagem de confirmação', ok: s.includes('mostrarConfirmacaoSolicitacao') },
  { nome: '9. Modal de confirmação', ok: s.includes('modalConfirmacao') && s.includes('Solicitação enviada!') },
  { nome: '10. Botão OK ENTENDI', ok: s.includes('OK, ENTENDI') },
];

console.log('=== VERIFICAÇÃO IDIOMAS ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
