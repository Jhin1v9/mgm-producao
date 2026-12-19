
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

// Encontrar o boot e adicionar criação de usuários
const oldBoot = `(async()=>{await openDB();renderIcons();`;
const newBoot = `(async()=>{
  await openDB();

  // Criar usuários padrão se não existirem
  try {
    const usuarios=await dbAll('usuarios');

    // Abner — Owner SUPREMO (nível 100)
    const abner=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
    if(!abner){
      await dbPut('usuarios',{id:Date.now()+'-abner',nome:'Abner Gabriel',role:'owner',nivel:100,matricula:'0801',ativo:true,createdAt:Date.now()});
      console.log('Owner criado: Abner Gabriel (0801)');
    }

    // Elias — Admin (nível 80)
    const elias=usuarios.find(u=>String(u.matricula)==='2840');
    if(!elias){
      await dbPut('usuarios',{id:Date.now()+'-elias',nome:'Elias Israel Mendes',role:'admin',nivel:80,matricula:'2840',ativo:true,createdAt:Date.now()});
      console.log('Admin criado: Elias Israel Mendes (2840)');
    }
  } catch(e) {
    console.error('Erro ao criar usuários padrão:', e);
  }

  renderIcons();`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH OK: boot com criação de usuários');
} else {
  console.log('PATCH: boot não encontrado');
  // Tentar encontrar o boot
  const idx = s.indexOf('await openDB()');
  console.log('await openDB() em:', idx);
  if(idx > -1){
    console.log('Contexto:', s.slice(idx-50, idx+100));
  }
}

fs.writeFileSync(file, s);
console.log('PATCH BOOT COMPLETO!');
