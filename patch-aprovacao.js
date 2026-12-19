
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. TELA DE ESCOLHER MATRÍCULA: mudar botão e lógica
// ==========================================

const oldBtnConfirmar = `<button class="btn-big btn-green" onclick="criarUsuarioComMatriculaEscolhida()">
    <span class="ic" data-ic="check"></span>CONFIRMAR MINHA MATRÍCULA
  </button>`;

const newBtnConfirmar = `<button class="btn-big btn-orange" onclick="solicitarAprovacao()">
    <span class="ic" data-ic="send"></span>SOLICITAR APROVAÇÃO
  </button>
  <div class="sub" style="margin-top:8px;text-align:center;">
    Seu cadastro será enviado para o administrador aprovar.
  </div>`;

if(s.includes(oldBtnConfirmar)){
  s = s.replace(oldBtnConfirmar, newBtnConfirmar);
  console.log('PATCH 1 OK: botão solicitar aprovação');
} else {
  console.log('PATCH 1: botão não encontrado');
}

// ==========================================
// 2. FUNÇÃO: SOLICITAR APROVAÇÃO (em vez de criar direto)
// ==========================================

const oldCriar = `async function criarUsuarioComMatriculaEscolhida(){
  const nome=document.getElementById('emNome').value.trim();
  const matricula=document.getElementById('emMatricula').value.trim();
  const role=document.getElementById('emRole').value;

  if(!nome){toast('Nome obrigatório');return}
  if(!matricula||matricula.length<1){toast('Escolha sua matrícula');return}
  if(matricula.length>6){toast('Matrícula deve ter no máximo 6 dígitos');return}

  const usuarios=await getUsuarios();
  if(usuarios.find(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast('Nome já existe');return}
  if(usuarios.find(u=>u.matricula===matricula)){toast('Matrícula já usada. Escolha outra.');return}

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
  console.log('PATCH 2 OK: solicitar aprovação');
} else {
  console.log('PATCH 2: função não encontrada');
}

// ==========================================
// 3. ADICIONAR STORE DE SOLICITAÇÕES NO IndexedDB
// ==========================================

const oldDB = `if(!d.objectStoreNames.contains('usuarios')) d.createObjectStore('usuarios',{keyPath:'id'});`;

const newDB = `if(!d.objectStoreNames.contains('usuarios')) d.createObjectStore('usuarios',{keyPath:'id'});
    if(!d.objectStoreNames.contains('solicitacoes')) d.createObjectStore('solicitacoes',{keyPath:'id'});`;

if(s.includes(oldDB)){
  s = s.replace(oldDB, newDB);
  console.log('PATCH 3 OK: store solicitacoes');
} else {
  console.log('PATCH 3: DB não encontrado');
}

// ==========================================
// 4. TELA ADMIN: mostrar solicitações pendentes
// ==========================================

const oldAdminCard = `<div class="card">
    <label>Usuarios cadastrados</label>
    <div id="adminUserList"></div>
  </div>`;

const newAdminCard = `<div class="card" id="cardSolicitacoes" style="display:none;">
    <label style="color:var(--orange);">SOLICITAÇÕES PENDENTES</label>
    <div id="adminSolicitacoes"></div>
  </div>
  <div class="card">
    <label>Usuarios cadastrados</label>
    <div id="adminUserList"></div>
  </div>`;

if(s.includes(oldAdminCard)){
  s = s.replace(oldAdminCard, newAdminCard);
  console.log('PATCH 4 OK: card solicitações no admin');
} else {
  console.log('PATCH 4: admin card não encontrado');
}

// ==========================================
// 5. FUNÇÃO: RENDERIZAR SOLICITAÇÕES NO ADMIN
// ==========================================

const oldShowAdmin = `async function showAdmin(){
  document.getElementById('cfgApi').value=await cfgGet('api','');
  document.getElementById('cfgRobos').value=await cfgGet('robos','MGM-1,MGM-2,MGM-3');
  document.getElementById('cfgMesas').value=await cfgGet('mesas','G1,G2,G3,G4');
  // Listar usuários
  const usuarios=await getUsuarios();
  document.getElementById('adminUserList').innerHTML=usuarios.map(u=>
    `<div class="hist-row"><div><b>${u.nome}</b><div class="sub">${u.role} · PIN ${u.pin}</div></div>
     <button class="btn-mini" onclick="apagarUser('${u.id}')"><span class="ic" data-ic="trash" data-s="14"></span></button></div>`
  ).join('')||'<div class="sub">Nenhum usuario</div>';
  renderIcons(document.getElementById('adminUserList'));
  show('v-admin');
}`;

const newShowAdmin = `async function showAdmin(){
  document.getElementById('cfgApi').value=await cfgGet('api','');
  document.getElementById('cfgRobos').value=await cfgGet('robos','MGM-1,MGM-2,MGM-3');
  document.getElementById('cfgMesas').value=await cfgGet('mesas','G1,G2,G3,G4');

  // Listar solicitações pendentes
  await renderAdminSolicitacoes();

  // Listar usuários
  const usuarios=await getUsuarios();
  document.getElementById('adminUserList').innerHTML=usuarios.map(u=>
    `<div class="hist-row"><div><b>${u.nome}</b><div class="sub">${u.role} · Matrícula: ${u.matricula}</div></div>
     <button class="btn-mini" onclick="apagarUser('${u.id}')"><span class="ic" data-ic="trash" data-s="14"></span></button></div>`
  ).join('')||'<div class="sub">Nenhum usuario</div>';
  renderIcons(document.getElementById('adminUserList'));
  show('v-admin');
}

async function renderAdminSolicitacoes(){
  const solicitacoes=(await dbAll('solicitacoes')).filter(x=>x.status==='pendente');
  const card=document.getElementById('cardSolicitacoes');
  const div=document.getElementById('adminSolicitacoes');

  if(solicitacoes.length===0){
    card.style.display='none';
    return;
  }

  card.style.display='block';
  div.innerHTML=solicitacoes.map(sol=>
    `<div class="hist-row" style="border-left:3px solid var(--orange);">
      <div style="flex:1;">
        <b>${sol.nome}</b>
        <div class="sub">${sol.role} · Matrícula: ${sol.matricula}</div>
        <div class="sub">${new Date(sol.createdAt).toLocaleString('pt-BR')}</div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-mini" style="background:var(--green);color:#fff;" onclick="aprovarSolicitacao('${sol.id}')">
          <span class="ic" data-ic="check" data-s="14"></span>Aprovar
        </button>
        <button class="btn-mini" style="background:var(--red);color:#fff;" onclick="rejeitarSolicitacao('${sol.id}')">
          <span class="ic" data-ic="x" data-s="14"></span>Rejeitar
        </button>
      </div>
    </div>`
  ).join('');
  renderIcons(div);
}`;

if(s.includes(oldShowAdmin)){
  s = s.replace(oldShowAdmin, newShowAdmin);
  console.log('PATCH 5 OK: showAdmin com solicitações');
} else {
  console.log('PATCH 5: showAdmin não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH APROVAÇÃO COMPLETO!');
