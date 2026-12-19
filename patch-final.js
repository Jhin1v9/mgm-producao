
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 6: Tela de novo usuário
const oldNovoUser = `<label>PIN (4 digitos) *</label>
    <input id="nuPin" type="password" maxlength="4" placeholder="****" autocomplete="off">
    <label>Confirmar PIN *</label>
    <input id="nuPin2" type="password" maxlength="4" placeholder="****" autocomplete="off">`;

const newNovoUser = `<label>NÚMERO DE MATRÍCULA *</label>
    <input id="nuMatricula" type="number" maxlength="6" placeholder="Ex: 2838" autocomplete="off" style="font-size:24px;text-align:center;letter-spacing:4px;">
    <div class="sub" style="margin-top:4px;">Número único do operário (crachá)</div>`;

if(s.includes(oldNovoUser)){
  s = s.replace(oldNovoUser, newNovoUser);
  console.log('PATCH 6 OK: novo usuário');
} else {
  console.log('PATCH 6: novo usuário não encontrado');
}

// PATCH 7: Função criar usuário
const oldCriarUser = `async function criarUsuario(){
  const nome=document.getElementById('nuNome').value.trim();
  const role=document.getElementById('nuRole').value;
  const pin=document.getElementById('nuPin').value;
  const pin2=document.getElementById('nuPin2').value;
  if(!nome){toast('Nome obrigatorio');return}
  if(pin.length!==4){toast('PIN deve ter 4 digitos');return}
  if(pin!==pin2){toast('PINs nao conferem');return}
  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome ja existe');return}
  if(usuarios.find(u=>u.pin===pin)){toast('PIN ja usado');return}
  await dbPut('usuarios',{id:uuid(),nome,role,pin,createdAt:Date.now()});
  toast('Usuario criado!');vib(50);
  document.getElementById('nuNome').value='';
  document.getElementById('nuPin').value='';
  document.getElementById('nuPin2').value='';
  show('v-login');renderUserList();
}`;

const newCriarUser = `async function criarUsuario(){
  const nome=document.getElementById('nuNome').value.trim();
  const role=document.getElementById('nuRole').value;
  const matricula=document.getElementById('nuMatricula').value.trim();

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Matrícula obrigatória');return}

  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome já existe');return}
  if(usuarios.find(u=>u.matricula===matricula)){toast('Matrícula já usada');return}

  await dbPut('usuarios',{id:uuid(),nome,role,matricula,ativo:true,createdAt:Date.now()});
  toast('Usuário criado!');vib(50);
  document.getElementById('nuNome').value='';
  document.getElementById('nuMatricula').value='';
  show('v-login');renderUserList();
}`;

if(s.includes(oldCriarUser)){
  s = s.replace(oldCriarUser, newCriarUser);
  console.log('PATCH 7 OK: criar usuário');
} else {
  console.log('PATCH 7: criar usuário não encontrado');
}

// PATCH 8: Lista de usuários
const oldUserList = `<div class="login-user ${selUser&&selUser.id===u.id?'sel':''}" onclick="selUserLogin('${u.id}')">
      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>
      <div class="login-info">
        <div class="login-name">${u.nome}</div>
        <div class="login-role">${u.role}</div>
      </div>
      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>
    </div>`;

const newUserList = `<div class="login-user" onclick="loginComMatricula('${u.matricula}')">
      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>
      <div class="login-info">
        <div class="login-name">${u.nome}</div>
        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>
      </div>
      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>
    </div>`;

if(s.includes(oldUserList)){
  s = s.replace(oldUserList, newUserList);
  console.log('PATCH 8 OK: lista usuários');
} else {
  console.log('PATCH 8: lista não encontrada');
}

// PATCH 9: Função selecionar usuário
const oldSelUser = `async function selUserLogin(id){
  const usuarios=await getUsuarios();
  selUser=usuarios.find(u=>u.id===id);
  document.getElementById('pinUserName').textContent=selUser.nome;
  pinBuf='';pinRender();
  show('v-pin');
}`;

const newSelUser = `async function loginComMatricula(matricula){
  pinBuf=matricula;
  await login();
}`;

if(s.includes(oldSelUser)){
  s = s.replace(oldSelUser, newSelUser);
  console.log('PATCH 9 OK: selecionar usuário');
} else {
  console.log('PATCH 9: selecionar não encontrado');
}

// PATCH 10: Tela de login
const oldLoginScreen = `<div class="sub" style="margin-top:16px">Quem esta produzindo hoje?</div>
  <div id="userList"></div>
  <button class="btn-big btn-orange" style="margin-top:14px" onclick="show('v-novousuario')">
    <span class="ic" data-ic="plus"></span>Novo usuario
  </button>`;

const newLoginScreen = `<div class="sub" style="margin-top:16px">Quem está produzindo hoje?</div>
  <div id="userList"></div>
  <div class="card" style="margin-top:14px;">
    <label>OU digite sua matrícula:</label>
    <input id="matriculaInput" type="number" placeholder="Ex: 2838" style="font-size:24px;text-align:center;letter-spacing:4px;" onkeydown="if(event.key==='Enter')document.getElementById('btnLoginMatricula').click()">
    <button id="btnLoginMatricula" class="btn-big btn-green" onclick="loginPelaMatriculaInput()">
      <span class="ic" data-ic="check"></span>ENTRAR
    </button>
  </div>
  <button class="btn-big btn-orange" style="margin-top:10px" onclick="show('v-novousuario')">
    <span class="ic" data-ic="plus"></span>Novo usuário (Admin)
  </button>`;

if(s.includes(oldLoginScreen)){
  s = s.replace(oldLoginScreen, newLoginScreen);
  console.log('PATCH 10 OK: tela login');
} else {
  console.log('PATCH 10: tela login não encontrada');
}

// PATCH 11: Função login pela matrícula (input direto)
const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `async function loginPelaMatriculaInput(){
  const matricula=document.getElementById('matriculaInput').value.trim();
  if(!matricula){toast('Digite sua matrícula');return}
  pinBuf=matricula;
  await login();
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 11 OK: função input matrícula');
} else {
  console.log('PATCH 11: boot não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCHES 6-11 OK!');
