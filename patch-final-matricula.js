
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. SUBSTITUIR FUNÇÃO criarUsuarioComMatriculaEscolhida
// ==========================================

// Encontrar a função pelo início e fim
const startIdx = s.indexOf('async function criarUsuarioComMatriculaEscolhida()');
if(startIdx !== -1){
  // Encontrar o fechamento da função (procurar por "}\n}" ou similar)
  let endIdx = s.indexOf('/* ================= BOOT', startIdx);
  if(endIdx === -1) endIdx = s.indexOf('async function loginPelaMatriculaInput', startIdx);

  if(endIdx !== -1){
    const newFunctions = `async function solicitarAprovacao(){
  const nome=document.getElementById('emNome').value.trim();
  let matricula=document.getElementById('emMatricula').value.trim();
  const role=document.getElementById('emRole').value;

  // Normalizar
  matricula=String(matricula).replace(/^0+/, '').trim();

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Escolha sua matrícula');return}
  if(matricula.length<2){toast('Matrícula deve ter no mínimo 2 dígitos');return}
  if(matricula.length>6){toast('Matrícula deve ter no máximo 6 dígitos');return}

  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome já existe');return}
  if(usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula)){toast('Matrícula já usada. Escolha outra.');return}

  // Criar solicitação pendente (não loga ainda)
  await dbPut('solicitacoes',{id:uuid(),nome,role,matricula,status:'pendente',createdAt:Date.now()});

  toast('Solicitação enviada! Aguarde aprovação do admin.');vib(50);

  // Voltar pra tela de login
  document.getElementById('emNome').value='';
  document.getElementById('emMatricula').value='';
  show('v-login');
}

async function aprovarSolicitacao(id){
  const solicitacoes=await dbAll('solicitacoes');
  const sol=solicitacoes.find(x=>x.id===id);
  if(!sol)return;

  // Criar usuário ativo
  await dbPut('usuarios',{id:uuid(),nome:sol.nome,role:sol.role,matricula:sol.matricula,ativo:true,createdAt:Date.now()});

  // Marcar solicitação como aprovada
  sol.status='aprovada';
  sol.aprovadaEm=Date.now();
  await dbPut('solicitacoes',sol);

  toast('Usuário aprovado: '+sol.nome);
  renderAdminSolicitacoes();
}

async function rejeitarSolicitacao(id){
  const solicitacoes=await dbAll('solicitacoes');
  const sol=solicitacoes.find(x=>x.id===id);
  if(!sol)return;

  sol.status='rejeitada';
  sol.rejeitadaEm=Date.now();
  await dbPut('solicitacoes',sol);

  toast('Solicitação rejeitada');
  renderAdminSolicitacoes();
}

`;

    s = s.slice(0, startIdx) + newFunctions + s.slice(endIdx);
    console.log('PATCH 2 OK: funções substituídas');
  } else {
    console.log('PATCH 2: fim da função não encontrado');
  }
} else {
  console.log('PATCH 2: função não encontrada');
}

// ==========================================
// 2. CRIAR USUÁRIO ABNER COM MATRÍCULA 0801 (no boot)
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `async function criarUsuarioPadrao(){
  // Criar usuário Abner com matrícula 0801 se não existir
  const usuarios=await getUsuarios();
  const existe=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!existe){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'admin',matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Usuário Abner criado com matrícula 0801');
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH BOOT OK: usuário padrão');
} else {
  console.log('PATCH BOOT: não encontrado');
}

// Adicionar chamada no boot
const oldBootCall = `(async()=>{await openDB();renderIcons();`;
const newBootCall = `(async()=>{await openDB();await criarUsuarioPadrao();renderIcons();`;

if(s.includes(oldBootCall)){
  s = s.replace(oldBootCall, newBootCall);
  console.log('PATCH BOOT CALL OK');
} else {
  console.log('PATCH BOOT CALL: não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH FINAL COMPLETO!');
