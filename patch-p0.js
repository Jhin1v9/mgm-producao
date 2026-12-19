
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. ESCONDER OWNER DA LISTA PÚBLICA
// ==========================================

const oldRenderUserList = `async function renderUserList(){
  const usuarios=await getUsuarios();
  const div=document.getElementById('userList');
  if(!usuarios.length){
    div.innerHTML='<div class="sub">Nenhum usuario cadastrado. Crie o primeiro!</div>';
    return;
  }
  div.innerHTML=usuarios.map(u=>`;

const newRenderUserList = `async function renderUserList(){
  const usuarios=await getUsuarios();
  const div=document.getElementById('userList');

  // Filtrar: não mostrar Owner na lista pública
  const publicos=usuarios.filter(u=>u.role!=='owner');

  // Filtrar: só mostrar usuários "lembrados" (se houver lista de lembrados)
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  const aMostrar=lembrados.length>0 ? publicos.filter(u=>lembrados.includes(u.id)) : publicos;

  if(!aMostrar.length){
    div.innerHTML='<div class="sub">Nenhum usuário salvo. Digite sua matrícula abaixo ou use "Primeiro acesso".</div>';
    return;
  }
  div.innerHTML=aMostrar.map(u=>`;

if(s.includes(oldRenderUserList)){
  s = s.replace(oldRenderUserList, newRenderUserList);
  console.log('PATCH 1a OK: filtrar owner e lembrados');
} else {
  console.log('PATCH 1a: renderUserList não encontrado');
}

// Adicionar botão X no card do usuário
const oldUserCard = `'<div class="login-user" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>' + '\n' +
'    </div>'`;

const newUserCard = `'<div class="login-user" style="position:relative;" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <button onclick="event.stopPropagation();esquecerUsuario(\'${u.id}\')" style="position:absolute;top:8px;right:8px;background:#fee2e2;border:none;color:#dc2626;width:28px;height:28px;border-radius:50%;font-weight:bold;cursor:pointer;font-size:14px;line-height:1;">×</button>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg);margin-right:24px;"></span>' + '\n' +
'    </div>'`;

if(s.includes(oldUserCard)){
  s = s.replace(oldUserCard, newUserCard);
  console.log('PATCH 1b OK: botão X no card');
} else {
  console.log('PATCH 1b: card não encontrado');
}

// ==========================================
// 2. FUNÇÃO: ESQUECER USUÁRIO (remover da lista de lembrados)
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `function esquecerUsuario(id){
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  const novos=lembrados.filter(x=>x!==id);
  localStorage.setItem('tasukete_lembrados',JSON.stringify(novos));
  toast('Usuário removido da lista');
  renderUserList();
}

function lembrarUsuario(id){
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  if(!lembrados.includes(id)){
    lembrados.push(id);
    localStorage.setItem('tasukete_lembrados',JSON.stringify(lembrados));
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções esquecer/lembrar');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. NO LOGIN: LEMBRAR USUÁRIO AUTOMATICAMENTE
// ==========================================

const oldLoginSuccess = `    // Salvar sessão no localStorage pra não perder
    localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));`;

const newLoginSuccess = `    // Salvar sessão no localStorage pra não perder
    localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));

    // Lembrar usuário (aparecer na lista da tela de login)
    lembrarUsuario(user.id);`;

if(s.includes(oldLoginSuccess)){
  s = s.replace(oldLoginSuccess, newLoginSuccess);
  console.log('PATCH 3 OK: lembrar no login');
} else {
  console.log('PATCH 3: login success não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH P0 COMPLETO!');
