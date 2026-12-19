
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. TELA DE LOGIN: trocar PIN por número de matrícula
// ==========================================

// Trocar o título da tela de PIN
const oldPinTitle = '<div class="sub">Digite seu PIN</div>';
const newPinTitle = '<div class="sub">Digite seu número de matrícula</div>';
if(s.includes(oldPinTitle)){
  s = s.replace(oldPinTitle, newPinTitle);
  console.log('PATCH 1 OK: título login');
} else {
  console.log('PATCH 1: título não encontrado');
}

// Trocar o display do PIN (4 dígitos) por display de matrícula (até 6 dígitos)
const oldPinDisplay = '<div class="pin-display" id="pinDisplay">____</div>';
const newPinDisplay = '<div class="pin-display" id="pinDisplay" style="letter-spacing:8px;font-size:28px;">______</div>';
if(s.includes(oldPinDisplay)){
  s = s.replace(oldPinDisplay, newPinDisplay);
  console.log('PATCH 2 OK: display matrícula');
} else {
  console.log('PATCH 2: display não encontrado');
}

// Trocar o PIN pad por teclado numérico de matrícula (0-9 + OK + C)
const oldPinPad = `<div class="pin-pad">
    <button onclick="pinAdd(1)">1</button><button onclick="pinAdd(2)">2</button><button onclick="pinAdd(3)">3</button>
    <button onclick="pinAdd(4)">4</button><button onclick="pinAdd(5)">5</button><button onclick="pinAdd(6)">6</button>
    <button onclick="pinAdd(7)">7</button><button onclick="pinAdd(8)">8</button><button onclick="pinAdd(9)">9</button>
    <button onclick="pinClear()">C</button><button onclick="pinAdd(0)">0</button><button onclick="pinDel()">&lt;</button>
  </div>`;

const newPinPad = `<div class="pin-pad" style="grid-template-columns:repeat(3,1fr);gap:8px;">
    <button onclick="pinAdd(1)">1</button><button onclick="pinAdd(2)">2</button><button onclick="pinAdd(3)">3</button>
    <button onclick="pinAdd(4)">4</button><button onclick="pinAdd(5)">5</button><button onclick="pinAdd(6)">6</button>
    <button onclick="pinAdd(7)">7</button><button onclick="pinAdd(8)">8</button><button onclick="pinAdd(9)">9</button>
    <button onclick="pinClear()" style="background:#dc2626;color:#fff;">C</button>
    <button onclick="pinAdd(0)">0</button>
    <button onclick="pinDel()" style="background:#4b5563;color:#fff;">⌫</button>
  </div>
  <button class="btn-big btn-green" style="margin-top:12px;" onclick="login()">
    <span class="ic" data-ic="check"></span>ENTRAR
  </button>`;

if(s.includes(oldPinPad)){
  s = s.replace(oldPinPinPad, newPinPad);
  console.log('PATCH 3 OK: teclado matrícula');
} else {
  console.log('PATCH 3: pin-pad não encontrado');
}

// ==========================================
// 2. LÓGICA DE LOGIN: matrícula em vez de PIN
// ==========================================

// Trocar a lógica do pinBuf (4 dígitos) por matrícula (até 6 dígitos)
const oldPinLogic = `let pinBuf='';
function pinRender(){let s='';for(let i=0;i<4;i++)s+=(pinBuf[i]||'_')+' ';document.getElementById('pinDisplay').textContent=s.trim()}
function pinAdd(n){if(pinBuf.length<4){pinBuf+=n;pinRender();if(pinBuf.length===4)setTimeout(login,150)}}
function pinDel(){pinBuf=pinBuf.slice(0,-1);pinRender()}
function pinClear(){pinBuf='';pinRender()}`;

const newPinLogic = `let pinBuf='';
const MATRICULA_LEN=6;
function pinRender(){let s='';for(let i=0;i<MATRICULA_LEN;i++)s+=(pinBuf[i]||'_')+' ';document.getElementById('pinDisplay').textContent=s.trim()}
function pinAdd(n){if(pinBuf.length<MATRICULA_LEN){pinBuf+=n;pinRender()}}
function pinDel(){pinBuf=pinBuf.slice(0,-1);pinRender()}
function pinClear(){pinBuf='';pinRender()}`;

if(s.includes(oldPinLogic)){
  s = s.replace(oldPinLogic, newPinLogic);
  console.log('PATCH 4 OK: lógica matrícula');
} else {
  console.log('PATCH 4: lógica pin não encontrada');
}

// ==========================================
// 3. FUNÇÃO LOGIN: buscar por matrícula
// ==========================================

const oldLogin = `async function login(){
  if(!selUser){toast('Selecione um usuario');return}
  if(pinBuf!==selUser.pin){
    document.getElementById('loginMsg').textContent='PIN invalido';
    vib([80,50,80]);pinBuf='';pinRender();return;
  }
  sess={user:selUser,robo:null,mesa:null,peca:null};
  document.getElementById('loginMsg').textContent='';
  pinClear();
  document.getElementById('setupUserName').textContent=sess.user.nome;
  document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin')?'flex':'none';
  await renderSetup();show('v-setup');vib(50);
  toast('Bem-vindo, '+sess.user.nome.split(' ')[0]+'!');
}`;

const newLogin = `async function login(){
  const matricula=pinBuf;
  if(!matricula||matricula.length<1){toast('Digite sua matrícula');return}

  // Buscar usuário pela matrícula
  const usuarios=await getUsuarios();
  const user=usuarios.find(u=>u.matricula===matricula);

  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();return;
  }

  if(!user.ativo){
    document.getElementById('loginMsg').textContent='Usuário desativado';
    vib([80,50,80]);pinBuf='';pinRender();return;
  }

  sess={user:user,robo:null,mesa:null,peca:null};
  document.getElementById('loginMsg').textContent='';
  pinClear();
  document.getElementById('setupUserName').textContent=sess.user.nome;
  document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin')?'flex':'none';
  await renderSetup();show('v-setup');vib(50);
  toast('Bem-vindo, '+sess.user.nome.split(' ')[0]+'!');
}`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('PATCH 5 OK: função login');
} else {
  console.log('PATCH 5: login não encontrado');
}

// ==========================================
// 4. TELA DE NOVO USUÁRIO: matrícula em vez de PIN
// ==========================================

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

// ==========================================
// 5. FUNÇÃO CRIAR USUÁRIO: com matrícula
// ==========================================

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

// ==========================================
// 6. LISTA DE USUÁRIOS: mostrar matrícula
// ==========================================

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

// ==========================================
// 7. FUNÇÃO SELECIONAR USUÁRIO: preencher matrícula
// ==========================================

const oldSelUser = `async function selUserLogin(id){
  const usuarios=await getUsuarios();
  selUser=usuarios.find(u=>u.id===id);
  document.getElementById('pinUserName').textContent=selUser.nome;
  pinBuf='';pinRender();
  show('v-pin');
}`;

const newSelUser = `async function loginComMatricula(matricula){
  // Preencher o buffer com a matrícula e logar direto
  pinBuf=matricula;
  await login();
}`;

if(s.includes(oldSelUser)){
  s = s.replace(oldSelUser, newSelUser);
  console.log('PATCH 9 OK: selecionar usuário');
} else {
  console.log('PATCH 9: selecionar não encontrado');
}

// ==========================================
// 8. TELA DE LOGIN: mostrar lista de usuários com matrícula
// ==========================================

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

// ==========================================
// 9. FUNÇÃO LOGIN PELA MATRÍCULA (input direto)
// ==========================================

// Adicionar função nova antes do boot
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
console.log('PATCH MATRÍCULA COMPLETO!');
