
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

const oldCriar = `async function criarUsuarioPadrao(){
  // Criar usuário Abner (Owner/Admin) com matrícula 0801 se não existir
  const usuarios=await getUsuarios();
  const existe=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!existe){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'owner',matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Usuário Owner criado: Abner Gabriel, matrícula 0801');
  }
}`;

const newCriar = `async function criarUsuarioPadrao(){
  const usuarios=await getUsuarios();

  // Abner — Owner SUPREMO (nível 100)
  const abner=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!abner){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'owner',nivel:100,matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Owner criado: Abner Gabriel (0801), nível 100');
  }

  // Elias — Admin (nível 80)
  const elias=usuarios.find(u=>String(u.matricula)==='2840');
  if(!elias){
    await dbPut('usuarios',{id:uuid(),nome:'Elias Israel Mendes',role:'admin',nivel:80,matricula:'2840',ativo:true,createdAt:Date.now()});
    console.log('Admin criado: Elias Israel Mendes (2840), nível 80');
  }
}`;

if(s.includes(oldCriar)){
  s = s.replace(oldCriar, newCriar);
  console.log('PATCH OK: Elias adicionado');
} else {
  console.log('PATCH: criarUsuarioPadrao não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH ELIAS COMPLETO!');
