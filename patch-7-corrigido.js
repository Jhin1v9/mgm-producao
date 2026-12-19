
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 7: Tela de novo usuário — trocar PIN por matrícula
const oldNovoUser = `<label>PIN (4 digitos) *</label>
    <input id="nuPin" type="password" maxlength="4" placeholder="****" autocomplete="off">
    <label>Confirmar PIN *</label>
    <input id="nuPin2" type="password" maxlength="4" placeholder="****" autocomplete="off">`;

const newNovoUser = `<label>NÚMERO DE MATRÍCULA *</label>
    <input id="nuMatricula" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="Ex: 2838" autocomplete="off" style="font-size:24px;text-align:center;letter-spacing:4px;">
    <div class="sub" style="margin-top:4px;">Número único do operário (crachá)</div>`;

if(s.includes(oldNovoUser)){
  s = s.replace(oldNovoUser, newNovoUser);
  console.log('PATCH 7a OK: tela novo usuário');
} else {
  console.log('PATCH 7a: novo usuário não encontrado');
}

// PATCH 7b: Função criarUsuario — trocar PIN por matrícula
const oldCriar = `async function criarUsuario(){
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

const newCriar = `async function criarUsuario(){
  const nome=document.getElementById('nuNome').value.trim();
  const role=document.getElementById('nuRole').value;
  let matricula=document.getElementById('nuMatricula').value.trim();

  // Normalizar matrícula
  matricula=String(matricula).replace(/^0+/, '').trim();

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Matrícula obrigatória');return}
  if(matricula.length<2){toast('Matrícula deve ter no mínimo 2 dígitos');return}
  if(matricula.length>6){toast('Matrícula deve ter no máximo 6 dígitos');return}

  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome já existe');return}
  if(usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula)){toast('Matrícula já usada');return}

  await dbPut('usuarios',{id:uuid(),nome,role,matricula,ativo:true,createdAt:Date.now()});
  toast('Usuário criado!');vib(50);
  document.getElementById('nuNome').value='';
  document.getElementById('nuMatricula').value='';
  show('v-login');renderUserList();
}`;

if(s.includes(oldCriar)){
  s = s.replace(oldCriar, newCriar);
  console.log('PATCH 7b OK: função criarUsuario');
} else {
  console.log('PATCH 7b: criarUsuario não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH 7 CORRIGIDO!');
