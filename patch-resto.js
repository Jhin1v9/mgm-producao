
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 4: Lógica do pinBuf (6 dígitos)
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
  console.log('PATCH 4: lógica pin não encontrado');
}

// PATCH 5: Função login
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

fs.writeFileSync(file, s);
console.log('PATCHES 4-5 OK!');
