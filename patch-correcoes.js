
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// CORREÇÃO 1: Normalização de matrícula (remove zeros à esquerda)
// ==========================================

const oldLogin = `async function login(){
  const matricula=pinBuf;
  if(!matricula||matricula.length<1){toast('Digite sua matrícula');return}

  const usuarios=await getUsuarios();
  const user=usuarios.find(u=>u.matricula===matricula);`;

const newLogin = `async function login(){
  let matricula=pinBuf;
  if(!matricula||matricula.length<1){toast('Digite sua matrícula');return}

  // Normalizar: remover zeros à esquerda e espaços
  matricula=String(matricula).replace(/^0+/, '').trim();

  const usuarios=await getUsuarios();
  const user=usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula);`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('CORREÇÃO 1 OK: normalização de matrícula');
} else {
  console.log('CORREÇÃO 1: login não encontrado');
}

// ==========================================
// CORREÇÃO 2: Error handling no login
// ==========================================

const oldLogin2 = `  sess={user:user,robo:null,mesa:null,peca:null};
  document.getElementById('loginMsg').textContent='';
  pinClear();
  document.getElementById('setupUserName').textContent=sess.user.nome;
  document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin')?'flex':'none';
  await renderSetup();show('v-setup');vib(50);
  toast('Bem-vindo, '+sess.user.nome.split(' ')[0]+'!');
}`;

const newLogin2 = `  try {
    sess={user:user,robo:null,mesa:null,peca:null};
    document.getElementById('loginMsg').textContent='';
    pinClear();
    document.getElementById('setupUserName').textContent=sess.user.nome;
    document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin')?'flex':'none';
    await renderSetup();show('v-setup');vib(50);
    toast('Bem-vindo, '+sess.user.nome.split(' ')[0]+'!');
  } catch(e) {
    console.error('Erro no login:', e);
    toast('Erro ao entrar. Tente novamente.');
    pinBuf='';pinRender();
  }
}`;

if(s.includes(oldLogin2)){
  s = s.replace(oldLogin2, newLogin2);
  console.log('CORREÇÃO 2 OK: error handling no login');
} else {
  console.log('CORREÇÃO 2: login parte 2 não encontrado');
}

// ==========================================
// CORREÇÃO 3: Validação de matrícula no criarUsuario
// ==========================================

const oldCriar = `async function criarUsuario(){
  const nome=document.getElementById('nuNome').value.trim();
  const role=document.getElementById('nuRole').value;
  const matricula=document.getElementById('nuMatricula').value.trim();

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Matrícula obrigatória');return}`;

const newCriar = `async function criarUsuario(){
  const nome=document.getElementById('nuNome').value.trim();
  const role=document.getElementById('nuRole').value;
  let matricula=document.getElementById('nuMatricula').value.trim();

  // Normalizar matrícula
  matricula=String(matricula).replace(/^0+/, '').trim();

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Matrícula obrigatória');return}
  if(matricula.length<2){toast('Matrícula deve ter no mínimo 2 dígitos');return}
  if(matricula.length>6){toast('Matrícula deve ter no máximo 6 dígitos');return}`;

if(s.includes(oldCriar)){
  s = s.replace(oldCriar, newCriar);
  console.log('CORREÇÃO 3 OK: validação de matrícula');
} else {
  console.log('CORREÇÃO 3: criarUsuario não encontrado');
}

// ==========================================
// CORREÇÃO 4: inputmode numeric nos campos de matrícula
// ==========================================

// Campo nuMatricula
const oldNuMatricula = '<input id="nuMatricula" type="number" maxlength="6" placeholder="Ex: 2838" autocomplete="off" style="font-size:24px;text-align:center;letter-spacing:4px;">';
const newNuMatricula = '<input id="nuMatricula" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Ex: 2838" autocomplete="off" style="font-size:24px;text-align:center;letter-spacing:4px;">';

if(s.includes(oldNuMatricula)){
  s = s.replace(oldNuMatricula, newNuMatricula);
  console.log('CORREÇÃO 4a OK: nuMatricula inputmode');
} else {
  console.log('CORREÇÃO 4a: nuMatricula não encontrado');
}

// Campo matriculaInput
const oldMatriculaInput = '<input id="matriculaInput" type="number" placeholder="Ex: 2838" style="font-size:24px;text-align:center;letter-spacing:4px;" onkeydown="if(event.key===\'Enter\')document.getElementById(\'btnLoginMatricula\').click()">';
const newMatriculaInput = '<input id="matriculaInput" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Ex: 2838" style="font-size:24px;text-align:center;letter-spacing:4px;" onkeydown="if(event.key===\'Enter\')document.getElementById(\'btnLoginMatricula\').click()">';

if(s.includes(oldMatriculaInput)){
  s = s.replace(oldMatriculaInput, newMatriculaInput);
  console.log('CORREÇÃO 4b OK: matriculaInput inputmode');
} else {
  console.log('CORREÇÃO 4b: matriculaInput não encontrado');
}

// Campo emMatricula
const oldEmMatricula = '<input id="emMatricula" type="number" maxlength="6" placeholder="Ex: 2838" style="font-size:28px;text-align:center;letter-spacing:6px;">';
const newEmMatricula = '<input id="emMatricula" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Ex: 2838" style="font-size:28px;text-align:center;letter-spacing:6px;">';

if(s.includes(oldEmMatricula)){
  s = s.replace(oldEmMatricula, newEmMatricula);
  console.log('CORREÇÃO 4c OK: emMatricula inputmode');
} else {
  console.log('CORREÇÃO 4c: emMatricula não encontrado');
}

// ==========================================
// CORREÇÃO 5: Feedback visual no loginPelaMatriculaInput
// ==========================================

const oldLoginInput = `async function loginPelaMatriculaInput(){
  const matricula=document.getElementById('matriculaInput').value.trim();
  if(!matricula){toast('Digite sua matrícula');return}
  pinBuf=matricula;
  await login();
}`;

const newLoginInput = `async function loginPelaMatriculaInput(){
  let matricula=document.getElementById('matriculaInput').value.trim();
  if(!matricula){toast('Digite sua matrícula');return}

  // Normalizar
  matricula=String(matricula).replace(/^0+/, '').trim();

  // Feedback visual
  const btn=document.getElementById('btnLoginMatricula');
  const oldText=btn.innerHTML;
  btn.innerHTML='<span class="ic" data-ic="refresh"></span>ENTRANDO...';
  btn.disabled=true;

  pinBuf=matricula;
  await login();

  // Restaurar botão
  btn.innerHTML=oldText;
  btn.disabled=false;
}`;

if(s.includes(oldLoginInput)){
  s = s.replace(oldLoginInput, newLoginInput);
  console.log('CORREÇÃO 5 OK: feedback visual no login');
} else {
  console.log('CORREÇÃO 5: loginPelaMatriculaInput não encontrado');
}

// ==========================================
// CORREÇÃO 6: Limpar input após erro no login
// ==========================================

const oldLoginError = `  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();return;
  }`;

const newLoginError = `  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();
    // Limpar input também
    const mi=document.getElementById('matriculaInput');
    if(mi)mi.value='';
    return;
  }`;

if(s.includes(oldLoginError)){
  s = s.replace(oldLoginError, newLoginError);
  console.log('CORREÇÃO 6 OK: limpar input após erro');
} else {
  console.log('CORREÇÃO 6: login error não encontrado');
}

fs.writeFileSync(file, s);
console.log('CORREÇÕES CRÍTICAS APLICADAS!');
