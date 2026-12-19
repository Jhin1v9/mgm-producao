
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Substituir loginPelaMatriculaInput com logs detalhados
const oldLoginInput = `async function loginPelaMatriculaInput(){
  let matricula=document.getElementById('matriculaInput').value.trim();
  if(!matricula){toast('Digite sua matrícula');return}`;

const newLoginInput = `async function loginPelaMatriculaInput(){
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

if(s.includes(oldLoginInput)){
  s = s.replace(oldLoginInput, newLoginInput);
  console.log('PATCH 1 OK: logs no loginPelaMatriculaInput');
}

// Adicionar log antes de chamar login()
const oldCallLogin = `  pinBuf=matricula;
  await login();`;

const newCallLogin = `  console.log('[LOGIN-INPUT] Chamando login() com pinBuf:', matricula);
  pinBuf=matricula;
  await login();
  console.log('[LOGIN-INPUT] login() retornou');`;

if(s.includes(oldCallLogin)){
  s = s.replace(oldCallLogin, newCallLogin);
  console.log('PATCH 2 OK: log antes de chamar login()');
}

// Adicionar log no início do login()
const oldLoginStart = `async function login(){
  console.log('[LOGIN] Iniciando login...');`;

const newLoginStart = `async function login(){
  console.log('[LOGIN] ========== LOGIN INICIADO ==========');
  console.log('[LOGIN] pinBuf:', pinBuf);
  console.log('[LOGIN] tentativasLogin:', tentativasLogin);`;

if(s.includes(oldLoginStart)){
  s = s.replace(oldLoginStart, newLoginStart);
  console.log('PATCH 3 OK: logs no início do login()');
}

// Adicionar log após buscar usuários
const oldGetUsers = `  const usuarios=await getUsuarios();
  console.log('[LOGIN] usuários no banco:', usuarios.length);`;

const newGetUsers = `  console.log('[LOGIN] Buscando usuários no IndexedDB...');
  const usuarios=await getUsuarios();
  console.log('[LOGIN] Usuários encontrados:', usuarios.length);
  console.log('[LOGIN] Lista de usuários:', usuarios.map(u=>u.matricula+'-'+u.nome).join(', '));`;

if(s.includes(oldGetUsers)){
  s = s.replace(oldGetUsers, newGetUsers);
  console.log('PATCH 4 OK: logs ao buscar usuários');
}

// Adicionar log ao encontrar usuário
const oldFindUser = `  const user=usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula);
  console.log('[LOGIN] usuário encontrado:', user ? user.nome : 'NENHUM');`;

const newFindUser = `  console.log('[LOGIN] Procurando matrícula:', matricula);
  const user=usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula);
  console.log('[LOGIN] Resultado da busca:', user ? 'ENCONTRADO: '+user.nome : 'NÃO ENCONTRADO');`;

if(s.includes(oldFindUser)){
  s = s.replace(oldFindUser, newFindUser);
  console.log('PATCH 5 OK: logs ao encontrar usuário');
}

// Adicionar log no try/catch
const oldTryCatch = `  try {
    tentativasLogin=0;
    console.log('[LOGIN] Logando usuário:', user.nome);`;

const newTryCatch = `  console.log('[LOGIN] Iniciando bloco try...');
  try {
    tentativasLogin=0;
    console.log('[LOGIN] Usuário válido, criando sessão...');`;

if(s.includes(oldTryCatch)){
  s = s.replace(oldTryCatch, newTryCatch);
  console.log('PATCH 6 OK: logs no try/catch');
}

// Adicionar log no catch
const oldCatch = `  } catch(e) {
    console.error('[LOGIN] ERRO:', e);`;

const newCatch = `  } catch(e) {
    console.error('[LOGIN] ========== ERRO NO LOGIN ==========');
    console.error('[LOGIN] Tipo:', e.constructor.name);
    console.error('[LOGIN] Mensagem:', e.message);
    console.error('[LOGIN] Stack:', e.stack);`;

if(s.includes(oldCatch)){
  s = s.replace(oldCatch, newCatch);
  console.log('PATCH 7 OK: logs no catch');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGIN DEBUG COMPLETO!');
