
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// 1. Adicionar store logs no IndexedDB
const oldStore = "if(!d.objectStoreNames.contains('solicitacoes')) d.createObjectStore('solicitacoes',{keyPath:'id'});";
const newStore = `if(!d.objectStoreNames.contains('solicitacoes')) d.createObjectStore('solicitacoes',{keyPath:'id'});
    if(!d.objectStoreNames.contains('logs')) d.createObjectStore('logs',{keyPath:'id'});`;

if(s.includes(oldStore) && !s.includes("createObjectStore('logs'")){
  s = s.replace(oldStore, newStore);
  console.log('Store logs adicionada');
} else {
  console.log('Store logs já existe ou padrão não encontrado');
}

// 2. Incrementar versão do DB pra 4
const oldVersion = "indexedDB.open('tasukete',3)";
const newVersion = "indexedDB.open('tasukete',4)";
if(s.includes(oldVersion)){
  s = s.replace(oldVersion, newVersion);
  console.log('DB versão atualizada para 4');
}

// 3. Adicionar botão de Logs no painel Admin
const oldAdminBtn = `<button class="btn-big btn-gray" onclick="exportarCSV()">`;

const newAdminBtn = `<button class="btn-big btn-gray" onclick="show('v-logs')">
    <span class="ic" data-ic="history"></span>Logs do sistema (Owner)
  </button>
  <button class="btn-big btn-gray" onclick="exportarCSV()">`;

if(s.includes(oldAdminBtn)){
  s = s.replace(oldAdminBtn, newAdminBtn);
  console.log('Botão de logs adicionado');
} else {
  console.log('Botão admin não encontrado');
}

// 4. Adicionar tela de Logs
const oldViewsEnd = `<!-- ADMIN -->
<div class="view" id="v-admin">`;

const newViewsEnd = `<!-- LOGS DO SISTEMA -->
<div class="view" id="v-logs">
  <div class="topbar">
    <button class="btn-mini" onclick="show('v-admin')"><span class="ic" data-ic="back"></span>Voltar</button>
    <h1>Logs do sistema</h1>
  </div>
  <div class="card">
    <div class="sub">Todas as ações dos usuários são registradas aqui.</div>
    <button class="btn-mini" onclick="renderLogs()" style="margin-bottom:10px;">Atualizar</button>
    <div id="logsList"></div>
  </div>
</div>

<!-- ADMIN -->
<div class="view" id="v-admin">`;

if(s.includes(oldViewsEnd)){
  s = s.replace(oldViewsEnd, newViewsEnd);
  console.log('Tela de logs adicionada');
} else {
  console.log('Views não encontradas');
}

// 5. Adicionar função renderLogs
const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `async function renderLogs(){
  const logs=(await getLogs()).sort((a,b)=>b.ts-a.ts).slice(0,100);
  const div=document.getElementById('logsList');
  if(!logs.length){
    div.innerHTML='<div class="sub">Nenhum log registrado ainda.</div>';
    return;
  }
  div.innerHTML=logs.map(l=>
    '<div class="hist-row">' +
      '<div style="flex:1;">' +
        '<b>'+l.userNome+'</b> · '+l.tipo+'<br>' +
        '<span class="sub">'+l.descricao+'</span><br>' +
        '<span class="sub">'+l.dia+' '+l.hora+'</span>' +
      '</div>' +
    '</div>'
  ).join('');
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('Função renderLogs adicionada');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGS UI COMPLETO!');
