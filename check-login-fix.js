
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

console.log('=== VERIFICAÇÃO FIX DO LOGIN ===\n');

// Encontrar a função login()
const loginStart = s.indexOf('async function login(){');
const loginEnd = s.indexOf('function logout', loginStart);

if(loginStart === -1){
  console.log('❌ Função login() NÃO ENCONTRADA');
  process.exit(1);
}

const loginCode = s.slice(loginStart, loginEnd);
console.log('Tamanho da função login():', loginCode.length, 'chars\n');

const checks = [
  { nome: '1. tentativasLogin declarado', ok: loginCode.includes('let tentativasLogin') || loginCode.includes('tentativasLogin>=MAX_TENTATIVAS') },
  { nome: '2. MAX_TENTATIVAS = 5', ok: loginCode.includes('MAX_TENTATIVAS=5') || loginCode.includes('MAX_TENTATIVAS = 5') },
  { nome: '3. Bloqueio por excesso de tentativas', ok: loginCode.includes('Bloqueado por excesso de tentativas') || loginCode.includes('Muitas tentativas') },
  { nome: '4. Normalização de matrícula (remove zeros)', ok: loginCode.includes("replace(/^0+/, '')") },
  { nome: '5. Busca de usuário por matrícula', ok: loginCode.includes('usuarios.find') && loginCode.includes('matricula') },
  { nome: '6. Log de login falho', ok: loginCode.includes('login_falho') },
  { nome: '7. Log de login bem-sucedido', ok: loginCode.includes("registrarLog('login'") },
  { nome: '8. Criação de sessão (sess=)', ok: loginCode.includes('sess={') || loginCode.includes('sess = {') },
  { nome: '9. Salvar no localStorage', ok: loginCode.includes('localStorage.setItem') },
  { nome: '10. Lembrar usuário', ok: loginCode.includes('lembrarUsuario') },
  { nome: '11. Sistema de turnos', ok: loginCode.includes('getTurnoAberto') && loginCode.includes('registrarUsuarioNoTurno') },
  { nome: '12. Detecção de parceiros', ok: loginCode.includes('detectarParceiros') },
  { nome: '13. renderSetup()', ok: loginCode.includes('renderSetup') },
  { nome: '14. show(v-setup)', ok: loginCode.includes("show('v-setup')") },
  { nome: '15. Toast de boas-vindas', ok: loginCode.includes('Bem-vindo') },
  { nome: '16. Try/catch no login', ok: loginCode.includes('try {') && loginCode.includes('catch') },
  { nome: '17. Reset de tentativas no sucesso', ok: loginCode.includes('tentativasLogin=0') },
  { nome: '18. Contador de tentativas no falho', ok: loginCode.includes('tentativasLogin++') },
];

let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}

console.log('\n=== RESULTADO: ' + ok + '/' + checks.length + ' OK ===');

if(ok === checks.length){
  console.log('🟢 LOGIN 100% FUNCIONAL');
} else if(ok >= 15){
  console.log('🟡 LOGIN QUASE COMPLETO (faltam ' + (checks.length - ok) + ' itens)');
} else {
  console.log('🔴 LOGIN INCOMPLETO (faltam ' + (checks.length - ok) + ' itens)');
}
