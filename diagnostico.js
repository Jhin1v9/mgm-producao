
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  DIAGNÓSTICO E2E — TASUKETE ROBOTS                        ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

// ========== 1. LOGIN ==========
console.log('═══ 1. LOGIN ═══');
const loginChecks = [
  { nome: 'Função login() existe', ok: s.includes('async function login()') },
  { nome: 'Função loginPelaMatriculaInput() existe', ok: s.includes('async function loginPelaMatriculaInput') },
  { nome: 'Botão ENTRAR chama função', ok: s.includes('onclick="loginPelaMatriculaInput()"') },
  { nome: 'Input matriculaInput existe', ok: s.includes('id="matriculaInput"') },
  { nome: 'Normalização de matrícula', ok: s.includes("replace(/^0+/, '')") },
  { nome: 'Limite de tentativas', ok: s.includes('MAX_TENTATIVAS') },
  { nome: 'Logs de login', ok: s.includes('[LOGIN]') },
  { nome: 'Cria sessão (sess={)', ok: s.includes('sess={user:user') },
  { nome: 'Renderiza setup', ok: s.includes('await renderSetup()') },
  { nome: 'Mostra v-setup', ok: s.includes("show('v-setup')") },
];

let loginOk = 0;
for (const c of loginChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) loginOk++;
}
console.log('Login: ' + loginOk + '/' + loginChecks.length + '\n');

// ========== 2. REGISTRO DE PRODUÇÃO ==========
console.log('═══ 2. REGISTRO DE PRODUÇÃO ═══');
const prodChecks = [
  { nome: 'Função registrar() existe', ok: s.includes('function registrar(') },
  { nome: 'BOA = 1 toque', ok: s.includes("if(tipo==='boa')") },
  { nome: 'Confirmar registro', ok: s.includes('async function confirmarRegistro') },
  { nome: 'Salva no IndexedDB', ok: s.includes("dbPut('registros'") },
  { nome: 'Log de produção', ok: s.includes("registrarLog('producao'") },
  { nome: 'Sync com servidor', ok: s.includes('syncProducaoServidor') },
];

let prodOk = 0;
for (const c of prodChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) prodOk++;
}
console.log('Produção: ' + prodOk + '/' + prodChecks.length + '\n');

// ========== 3. SISTEMA DE PARCEIROS ==========
console.log('═══ 3. SISTEMA DE PARCEIROS ═══');
const parcChecks = [
  { nome: 'getTurnoAtual()', ok: s.includes('function getTurnoAtual') },
  { nome: 'criarTurno()', ok: s.includes('async function criarTurno') },
  { nome: 'detectarParceiros()', ok: s.includes('async function detectarParceiros') },
  { nome: 'Card do parceiro', ok: s.includes('cardParceiro') },
  { nome: 'Botão INTERVALO', ok: s.includes('toggleIntervalo') },
  { nome: 'Fim de turno conjunto', ok: s.includes('solicitarFimTurno') },
];

let parcOk = 0;
for (const c of parcChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) parcOk++;
}
console.log('Parceiros: ' + parcOk + '/' + parcChecks.length + '\n');

// ========== 4. WIZARD DE REGISTRO ==========
console.log('═══ 4. WIZARD DE REGISTRO ═══');
const wizChecks = [
  { nome: 'Wizard 3 steps', ok: s.includes('wizardStep1') && s.includes('wizardStep2') && s.includes('wizardStep3') },
  { nome: 'Foto obrigatória', ok: s.includes('Tire uma foto de perfil primeiro') },
  { nome: 'Preview da foto', ok: s.includes('fotoPreview') },
  { nome: 'Crop 200x200', ok: s.includes('const size=200') },
  { nome: 'Solicitar aprovação', ok: s.includes('solicitarAprovacao') },
  { nome: 'Aprovar solicitação', ok: s.includes('aprovarSolicitacao') },
];

let wizOk = 0;
for (const c of wizChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) wizOk++;
}
console.log('Wizard: ' + wizOk + '/' + wizChecks.length + '\n');

// ========== 5. LOGS ==========
console.log('═══ 5. LOGS ═══');
const logChecks = [
  { nome: 'registrarLog()', ok: s.includes('async function registrarLog') },
  { nome: 'Store logs no IndexedDB', ok: s.includes("createObjectStore('logs'") },
  { nome: 'Log de login', ok: s.includes("registrarLog('login'") },
  { nome: 'Log de login falho', ok: s.includes("registrarLog('login_falho'") },
  { nome: 'Log de logout', ok: s.includes("registrarLog('logout'") },
  { nome: 'Log de produção', ok: s.includes("registrarLog('producao'") },
  { nome: 'Tela de logs', ok: s.includes('v-logs') },
  { nome: 'IP + fingerprint', ok: s.includes('getDeviceFingerprint') && s.includes('getIPAddress') },
];

let logOk = 0;
for (const c of logChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) logOk++;
}
console.log('Logs: ' + logOk + '/' + logChecks.length + '\n');

// ========== 6. i18n ==========
console.log('═══ 6. INTERNACIONALIZAÇÃO ═══');
const i18nChecks = [
  { nome: 'Seletor de idiomas', ok: s.includes('langSelector') },
  { nome: 'Bandeira do Brasil', ok: s.includes('#009C3B') },
  { nome: 'Bandeira da Espanha', ok: s.includes('#AA151B') },
  { nome: 'Bandeira da Catalunha', ok: s.includes('#FCDD09') },
  { nome: 'Função setLang()', ok: s.includes('function setLang') },
  { nome: 'Sistema i18n', ok: s.includes('const i18n') },
];

let i18nOk = 0;
for (const c of i18nChecks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) i18nOk++;
}
console.log('i18n: ' + i18nOk + '/' + i18nChecks.length + '\n');

// ========== 7. WORKSPACE ==========
console.log('═══ 7. WORKSPACE ═══');
const wsExists = fs.existsSync('C:/Users/Abner/Documents/mgm-producao/client/workspace.html');
console.log((wsExists ? '✅' : '❌') + ' workspace.html existe');
console.log('Workspace: ' + (wsExists ? '1/1' : '0/1') + '\n');

// ========== RESUMO ==========
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  RESUMO DO DIAGNÓSTICO                                     ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const total = loginOk + prodOk + parcOk + wizOk + logOk + i18nOk + (wsExists ? 1 : 0);
const max = loginChecks.length + prodChecks.length + parcChecks.length + wizChecks.length + logChecks.length + i18nChecks.length + 1;

console.log('Login:        ' + loginOk + '/' + loginChecks.length);
console.log('Produção:     ' + prodOk + '/' + prodChecks.length);
console.log('Parceiros:    ' + parcOk + '/' + parcChecks.length);
console.log('Wizard:       ' + wizOk + '/' + wizChecks.length);
console.log('Logs:         ' + logOk + '/' + logChecks.length);
console.log('i18n:         ' + i18nOk + '/' + i18nChecks.length);
console.log('Workspace:    ' + (wsExists ? '1' : '0') + '/1');
console.log('\nTOTAL:        ' + total + '/' + max + ' (' + Math.round(total/max*100) + '%)');

if (loginOk < loginChecks.length) {
  console.log('\n🔴 PROBLEMA CRÍTICO: Login incompleto!');
}
