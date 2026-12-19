
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

console.log('Tamanho original:', s.length);

// 1. Remover a tela de PIN (v-pin)
const pinViewStart = s.indexOf('<!-- LOGIN: PIN DO USUÁRIO SELECIONADO -->');
const pinViewEnd = s.indexOf('<!-- NOVO USUÁRIO -->');

if (pinViewStart !== -1 && pinViewEnd !== -1) {
  s = s.slice(0, pinViewStart) + s.slice(pinViewEnd);
  console.log('PATCH 1 OK: tela de PIN removida');
} else {
  console.log('PATCH 1: marcadores não encontrados');
  console.log('pinViewStart:', pinViewStart);
  console.log('pinViewEnd:', pinViewEnd);
}

// 2. Remover funções do PIN
const pinFunctions = [
  'function pinRender()',
  'function pinAdd(',
  'function pinDel()',
  'function pinClear()'
];

for (const func of pinFunctions) {
  const start = s.indexOf(func);
  if (start !== -1) {
    // Encontrar o fim da função (próxima função ou comentário)
    let end = s.indexOf('\nfunction ', start + 10);
    if (end === -1) end = s.indexOf('\n/*', start + 10);
    if (end === -1) end = start + 500;

    s = s.slice(0, start) + s.slice(end);
    console.log('PATCH OK: removido', func);
  }
}

// 3. Atualizar loginComMatricula pra não usar pinBuf
const oldLoginComMatricula = `async function loginComMatricula(matricula){
  pinBuf=matricula;
  await login();
}`;

const newLoginComMatricula = `async function loginComMatricula(matricula){
  await login(matricula);
}`;

if (s.includes(oldLoginComMatricula)) {
  s = s.replace(oldLoginComMatricula, newLoginComMatricula);
  console.log('PATCH 3 OK: loginComMatricula atualizado');
}

// 4. Atualizar função login pra receber matrícula direto
const oldLoginStart = `async function login(){
  console.log('[LOGIN] ========== LOGIN INICIADO ==========');
  console.log('[LOGIN] pinBuf:', pinBuf);`;

const newLoginStart = `async function login(matriculaInput){
  console.log('[LOGIN] ========== LOGIN INICIADO ==========');
  let pinBuf = matriculaInput || '';
  console.log('[LOGIN] matrícula:', pinBuf);`;

if (s.includes(oldLoginStart)) {
  s = s.replace(oldLoginStart, newLoginStart);
  console.log('PATCH 4 OK: login recebe matrícula');
}

// 5. Atualizar loginPelaMatriculaInput
const oldLoginPelaInput = `async function loginPelaMatriculaInput(){
  console.log('[LOGIN-INPUT] Função chamada');
  let matricula=document.getElementById('matriculaInput').value.trim();
  console.log('[LOGIN-INPUT] Matrícula digitada:', matricula);

  if(!matricula){
    console.log('[LOGIN-INPUT] ERRO: Matrícula vazia');
    toast('Digite sua matrícula');
    document.getElementById('loginMsg').textContent='Digite sua matrícula';
    return;
  }

  // Normalizar
  matricula=String(matricula).replace(/^0+/, '').trim();
  console.log('[LOGIN-INPUT] Matrícula normalizada:', matricula);`;

const newLoginPelaInput = `async function loginPelaMatriculaInput(){
  console.log('[LOGIN-INPUT] Função chamada');
  let matricula=document.getElementById('matriculaInput').value.trim();
  console.log('[LOGIN-INPUT] Matrícula digitada:', matricula);

  if(!matricula){
    console.log('[LOGIN-INPUT] ERRO: Matrícula vazia');
    toast('Digite sua matrícula');
    document.getElementById('loginMsg').textContent='Digite sua matrícula';
    return;
  }

  // Normalizar
  matricula=String(matricula).replace(/^0+/, '').trim();
  console.log('[LOGIN-INPUT] Matrícula normalizada:', matricula);
  await login(matricula);
  return;`;

if (s.includes(oldLoginPelaInput)) {
  s = s.replace(oldLoginPelaInput, newLoginPelaInput);
  console.log('PATCH 5 OK: loginPelaMatriculaInput atualizado');
}

fs.writeFileSync(file, s);
console.log('Tamanho final:', s.length);
console.log('PATCH REMOVE PIN COMPLETO!');
