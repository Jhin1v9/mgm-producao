
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Adicionar logs no openDB()
const oldOpen = `function openDB(){return new Promise((res,rej)=>{
  const r=indexedDB.open('tasukete',6);`;

const newOpen = `function openDB(){return new Promise((res,rej)=>{
  console.log('[DB] Abrindo IndexedDB...');
  const r=indexedDB.open('tasukete',6);`;

if(s.includes(oldOpen)){
  s = s.replace(oldOpen, newOpen);
  console.log('PATCH 1 OK: log no início do openDB');
}

const oldSuccess = `  r.onsuccess=e=>{db=e.target.result;res()};`;
const newSuccess = `  r.onsuccess=e=>{db=e.target.result;console.log('[DB] IndexedDB aberto com sucesso');res()};`;

if(s.includes(oldSuccess)){
  s = s.replace(oldSuccess, newSuccess);
  console.log('PATCH 2 OK: log no sucesso');
}

const oldError = `  r.onerror=rej;`;
const newError = `  r.onerror=(e)=>{console.error('[DB] ERRO ao abrir IndexedDB:', e.target.error);rej(e.target.error)};`;

if(s.includes(oldError)){
  s = s.replace(oldError, newError);
  console.log('PATCH 3 OK: log no erro');
}

// Adicionar log no getUsuarios
const oldGetUsuarios = `async function getUsuarios(){return dbAll('usuarios')}`;
const newGetUsuarios = `async function getUsuarios(){
  console.log('[DB] getUsuarios() chamado, db:', typeof db);
  if(!db){
    console.error('[DB] ERRO: db não está inicializado!');
    throw new Error('IndexedDB não inicializado');
  }
  return dbAll('usuarios');
}`;

if(s.includes(oldGetUsuarios)){
  s = s.replace(oldGetUsuarios, newGetUsuarios);
  console.log('PATCH 4 OK: log no getUsuarios');
}

fs.writeFileSync(file, s);
console.log('PATCH OPENDB DEBUG COMPLETO!');
