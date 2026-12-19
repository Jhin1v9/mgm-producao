
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 9: Função selecionar usuário (login direto pela matrícula)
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
  console.log('PATCH 9 OK: loginComMatricula');
} else {
  console.log('PATCH 9: selUserLogin não encontrado');
}

// PATCH 10: Tela de login com input de matrícula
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
  console.log('PATCH 11 OK: loginPelaMatriculaInput');
} else {
  console.log('PATCH 11: boot não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCHES 9-11 OK!');
