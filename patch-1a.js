
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Encontrar e substituir o início do renderUserList
const oldRender = `async function renderUserList(){
  const usuarios=await getUsuarios();
  const div=document.getElementById('userList');
  if(!usuarios.length){
    div.innerHTML='<div class="sub">Nenhum usuario cadastrado. Crie o primeiro!</div>';
    return;
  }
  div.innerHTML=usuarios.map(u=>`;

const newRender = `async function renderUserList(){
  const usuarios=await getUsuarios();
  const div=document.getElementById('userList');

  // Não mostrar Owner na lista pública
  const publicos=usuarios.filter(u=>u.role!=='owner');

  // Só mostrar lembrados (se houver lista de lembrados)
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  const aMostrar=lembrados.length>0 ? publicos.filter(u=>lembrados.includes(u.id)) : publicos;

  if(!aMostrar.length){
    div.innerHTML='<div class="sub">Nenhum usuário salvo. Digite sua matrícula abaixo ou use "Primeiro acesso".</div>';
    return;
  }
  div.innerHTML=aMostrar.map(u=>`;

if(s.includes(oldRender)){
  s = s.replace(oldRender, newRender);
  console.log('PATCH 1a OK: Owner filtrado + lógica de lembrados');
} else {
  console.log('PATCH 1a: renderUserList não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH 1a APLICADO!');
