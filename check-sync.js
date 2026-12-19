
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. API_URL configurado', ok: s.includes('API_URL') && s.includes('tasukete_api_url') },
  { nome: '2. checkServidor()', ok: s.includes('async function checkServidor') },
  { nome: '3. syncProducaoServidor()', ok: s.includes('async function syncProducaoServidor') },
  { nome: '4. Sync no confirmarRegistro', ok: s.includes('syncProducaoServidor(editReg)') },
  { nome: '5. Status do servidor no admin', ok: s.includes('cfgStatus') && s.includes('testarServidor') },
  { nome: '6. Botão testar conexão', ok: s.includes('Testar conexão') },
];

console.log('=== VERIFICAÇÃO SYNC ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
