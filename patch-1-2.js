
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 1: Botão "SOLICITAR APROVAÇÃO"
const oldBtn = '<button class="btn-big btn-green" onclick="criarUsuarioComMatriculaEscolhida()">\n    <span class="ic" data-ic="check"></span>CONFIRMAR MINHA MATRÍCULA\n  </button>';

const newBtn = '<button class="btn-big btn-orange" onclick="solicitarAprovacao()">\n    <span class="ic" data-ic="send"></span>SOLICITAR APROVAÇÃO\n  </button>\n  <div class="sub" style="margin-top:8px;text-align:center;">\n    Seu cadastro será enviado para o administrador aprovar.\n  </div>';

if(s.includes(oldBtn)){
  s = s.replace(oldBtn, newBtn);
  console.log('PATCH 1 OK: botão solicitar aprovação');
} else {
  console.log('PATCH 1: botão não encontrado');
}

// PATCH 2: Função solicitarAprovacao
const oldCriar = `async function criarUsuarioComMatriculaEscolhida(){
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

  await dbPut('usuarios',{id:uuid(),nome,role,matricula,ativo:true,createdAt:Date.now()});
  toast('Matrícula '+matricula+' registrada!');vib(50);

  // Logar automaticamente
  pinBuf=matricula;
  await login();
}`;

const newCriar = `async function solicitarAprovacao(){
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
}`;

if(s.includes(oldCriar)){
  s = s.replace(oldCriar, newCriar);
  console.log('PATCH 2 OK: solicitarAprovacao');
} else {
  console.log('PATCH 2: função não encontrada');
}

fs.writeFileSync(file, s);
console.log('PATCHES 1-2 APLICADOS!');
