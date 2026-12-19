
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Atualizar a função criarUsuarioPadrao pra incluir role 'owner'
const oldCriarPadrao = `async function criarUsuarioPadrao(){
  // Criar usuário Abner com matrícula 0801 se não existir
  const usuarios=await getUsuarios();
  const existe=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!existe){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'admin',matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Usuário Abner criado com matrícula 0801');
  }
}`;

const newCriarPadrao = `async function criarUsuarioPadrao(){
  // Criar usuário Abner (Owner/Admin) com matrícula 0801 se não existir
  const usuarios=await getUsuarios();
  const existe=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!existe){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'owner',matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Usuário Owner criado: Abner Gabriel, matrícula 0801');
  }
}`;

if(s.includes(oldCriarPadrao)){
  s = s.replace(oldCriarPadrao, newCriarPadrao);
  console.log('PATCH OK: usuário Owner');
} else {
  console.log('PATCH: função não encontrada');
}

// Atualizar o select de role no novo usuário pra incluir 'owner'
const oldRoleSelect = `<select id="nuRole">
      <option value="operario">Operario</option>
      <option value="supervisor">Supervisor</option>
    </select>`;

const newRoleSelect = `<select id="nuRole">
      <option value="operario">Operário</option>
      <option value="supervisor">Supervisor</option>
      <option value="admin">Admin</option>
      <option value="owner">Owner</option>
    </select>`;

if(s.includes(oldRoleSelect)){
  s = s.replace(oldRoleSelect, newRoleSelect);
  console.log('PATCH OK: select com owner');
} else {
  console.log('PATCH: select não encontrado');
}

// Atualizar o select de role no primeiro acesso
const oldEmRole = `<select id="emRole">
      <option value="operario">Operario</option>
      <option value="supervisor">Supervisor</option>
    </select>`;

const newEmRole = `<select id="emRole">
      <option value="operario">Operário</option>
      <option value="supervisor">Supervisor</option>
    </select>`;

if(s.includes(oldEmRole)){
  s = s.replace(oldEmRole, newEmRole);
  console.log('PATCH OK: emRole atualizado');
}

// Atualizar a verificação de admin no login pra incluir 'owner'
const oldBtnAdmin = `document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin')?'flex':'none';`;

const newBtnAdmin = `document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin'||sess.user.role==='owner')?'flex':'none';`;

if(s.includes(oldBtnAdmin)){
  s = s.replace(oldBtnAdmin, newBtnAdmin);
  console.log('PATCH OK: btnAdmin com owner');
} else {
  console.log('PATCH: btnAdmin não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH OWNER COMPLETO!');
