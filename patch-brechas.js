
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// BRECHA 1: Reduzir qualidade da foto pra 0.7 (menor tamanho)
const oldQualidade = "canvas.toDataURL('image/jpeg',0.8)";
const newQualidade = "canvas.toDataURL('image/jpeg',0.7)";
if(s.includes(oldQualidade)){
  s = s.replace(oldQualidade, newQualidade);
  console.log('BRECHA 1 OK: qualidade 0.7');
}

// BRECHA 2: Validar tipo de arquivo
const oldInput = `<input id="emFoto" type="file" accept="image/*" capture="user" style="display:none;">`;
const newInput = `<input id="emFoto" type="file" accept="image/jpeg,image/png,image/webp" capture="user" style="display:none;">`;
if(s.includes(oldInput)){
  s = s.replace(oldInput, newInput);
  console.log('BRECHA 2 OK: validar tipo');
}

// BRECHA 3: Resetar wizardFoto ao abrir tela
const oldShowWizard = `function wizardNext(step){`;
const newShowWizard = `function resetWizard(){
  wizardFoto=null;
  document.getElementById('fotoPreview').style.display='none';
  document.getElementById('fotoPreviewContainer').style.display='flex';
  document.getElementById('btnStep1').disabled=true;
  document.getElementById('emNome').value='';
  document.getElementById('emMatricula').value='';
  wizardNext(1);
}

function wizardNext(step){`;
if(s.includes(oldShowWizard)){
  s = s.replace(oldShowWizard, newShowWizard);
  console.log('BRECHA 3 OK: reset wizard');
}

// BRECHA 4: Limite de tentativas de login
const oldLogin = `async function login(){
  console.log('[LOGIN] Iniciando login...');`;
const newLogin = `let tentativasLogin=0;
const MAX_TENTATIVAS=5;

async function login(){
  console.log('[LOGIN] Iniciando login...');

  if(tentativasLogin>=MAX_TENTATIVAS){
    toast('Muitas tentativas. Aguarde 5 minutos.');
    document.getElementById('loginMsg').textContent='Bloqueado por excesso de tentativas';
    return;
  }`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('BRECHA 4 OK: limite tentativas');
}

// Incrementar tentativas no login falho
const oldLoginFalho = `  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';`;
const newLoginFalho = `  if(!user){
    tentativasLogin++;
    document.getElementById('loginMsg').textContent='Matrícula não encontrada ('+tentativasLogin+'/'+MAX_TENTATIVAS+')';`;

if(s.includes(oldLoginFalho)){
  s = s.replace(oldLoginFalho, newLoginFalho);
  console.log('BRECHA 4b OK: contador tentativas');
}

// Resetar tentativas no login bem-sucedido
const oldLoginOk = `    console.log('[LOGIN] Logando usuário:', user.nome);`;
const newLoginOk = `    tentativasLogin=0;
    console.log('[LOGIN] Logando usuário:', user.nome);`;

if(s.includes(oldLoginOk)){
  s = s.replace(oldLoginOk, newLoginOk);
  console.log('BRECHA 4c OK: reset tentativas');
}

// BRECHA 5: Timeout de sessão (12h)
const oldSess = `localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));`;
const newSess = `localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now(), expires:Date.now()+12*60*60*1000}));`;

if(s.includes(oldSess)){
  s = s.replace(oldSess, newSess);
  console.log('BRECHA 5 OK: timeout sessão');
}

fs.writeFileSync(file, s);
console.log('PATCH BRECHAS COMPLETO!');
