
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. CRIAR USUÁRIOS PADRÃO (Abner Owner supremo + Elias Admin)
// ==========================================

const oldCriarPadrao = `async function criarUsuarioPadrao(){
  // Criar usuário Abner (Owner/Admin) com matrícula 0801 se não existir
  const usuarios=await getUsuarios();
  const existe=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!existe){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'owner',matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Usuário Owner criado: Abner Gabriel, matrícula 0801');
  }
}`;

const newCriarPadrao = `async function criarUsuarioPadrao(){
  const usuarios=await getUsuarios();

  // Abner — Owner SUPREMO (nível máximo, só ele pode rebaixar/aumentar outros)
  const abner=usuarios.find(u=>String(u.matricula)==='801'||String(u.matricula)==='0801');
  if(!abner){
    await dbPut('usuarios',{id:uuid(),nome:'Abner Gabriel',role:'owner',nivel:100,matricula:'0801',ativo:true,createdAt:Date.now()});
    console.log('Owner criado: Abner Gabriel (0801), nível 100');
  }

  // Elias — Admin (nível 80, abaixo do Abner)
  const elias=usuarios.find(u=>String(u.matricula)==='2840');
  if(!elias){
    await dbPut('usuarios',{id:uuid(),nome:'Elias Israel Mendes',role:'admin',nivel:80,matricula:'2840',ativo:true,createdAt:Date.now()});
    console.log('Admin criado: Elias Israel Mendes (2840), nível 80');
  }
}`;

if(s.includes(oldCriarPadrao)){
  s = s.replace(oldCriarPadrao, newCriarPadrao);
  console.log('PATCH 1 OK: usuários padrão com hierarquia');
} else {
  console.log('PATCH 1: criarUsuarioPadrao não encontrado');
}

// ==========================================
// 2. SISTEMA DE HIERARQUIA — SÓ OWNER PODE MUDAR NÍVEIS
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= HIERARQUIA DE PERMISSÕES ================= */
// Níveis: owner=100, admin=80, supervisor=60, operario=40
// REGRA: Só quem tem nível MAIOR pode alterar nível de outro
// Owner (100) pode alterar qualquer um
// Admin (80) pode alterar supervisor e operario, MAS NÃO owner
// Supervisor (60) pode alterar operario, MAS NÃO admin nem owner

function getNivelMaximo(userRole){
  const niveis={owner:100,admin:80,supervisor:60,operario:40};
  return niveis[userRole]||0;
}

function podeAlterarNivel(usuarioAtual, alvo){
  // Owner pode alterar qualquer um (menos ele mesmo)
  if(usuarioAtual.role==='owner' && alvo.role!=='owner') return true;

  // Admin pode alterar supervisor e operario (não owner nem admin)
  if(usuarioAtual.role==='admin' && (alvo.role==='supervisor'||alvo.role==='operario')) return true;

  // Supervisor pode alterar operario
  if(usuarioAtual.role==='supervisor' && alvo.role==='operario') return true;

  return false;
}

async function alterarNivelUsuario(alvoId, novoRole){
  if(!sess){
    toast('Você precisa estar logado');
    return false;
  }

  const usuarios=await getUsuarios();
  const alvo=usuarios.find(u=>u.id===alvoId);

  if(!alvo){
    toast('Usuário não encontrado');
    return false;
  }

  // Verificar permissão
  if(!podeAlterarNivel(sess.user, alvo)){
    toast('Você não tem permissão para alterar este usuário');
    await registrarLog('permissao_negada', sess.user.nome+' tentou alterar '+alvo.nome+' para '+novoRole, {
      usuarioAtual:sess.user.nome,
      alvo:alvo.nome,
      novoRole:novoRole
    });
    return false;
  }

  // Não pode alterar a si mesmo
  if(alvoId===sess.user.id){
    toast('Você não pode alterar seu próprio nível');
    return false;
  }

  // Alterar
  alvo.role=novoRole;
  alvo.nivel=getNivelMaximo(novoRole);
  alvo.alteradoPor=sess.user.nome;
  alvo.alteradoEm=Date.now();
  await dbPut('usuarios',alvo);

  // Log
  await registrarLog('alteracao_nivel', sess.user.nome+' alterou '+alvo.nome+' para '+novoRole, {
    usuarioAtual:sess.user.nome,
    alvo:alvo.nome,
    novoRole:novoRole,
    nivel:alvo.nivel
  });

  toast(alvo.nome+' agora é '+novoRole);
  return true;
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: sistema de hierarquia');
}

// ==========================================
// 3. TELA DE GERENCIAR USUÁRIOS (só Owner/Admin)
// ==========================================

const oldAdminCard = `<div class="card">
    <label>Usuarios cadastrados</label>
    <div id="adminUserList"></div>
  </div>`;

const newAdminCard = `<div class="card" id="cardGerenciarUsuarios">
    <label>Usuarios cadastrados</label>
    <div class="sub" style="margin-bottom:8px;">Clique no nível para alterar (se tiver permissão)</div>
    <div id="adminUserList"></div>
  </div>`;

if(s.includes(oldAdminCard)){
  s = s.replace(oldAdminCard, newAdminCard);
  console.log('PATCH 3 OK: card gerenciar usuários');
}

// ==========================================
// 4. ATUALIZAR LISTA DE USUÁRIOS COM BOTÃO DE ALTERAR NÍVEL
// ==========================================

const oldRenderAdmin = `  // Listar usuários
  const usuarios=await getUsuarios();
  document.getElementById('adminUserList').innerHTML=usuarios.map(u=>
    '<div class="hist-row"><div><b>'+u.nome+'</b><div class="sub">'+u.role+' · Matrícula: '+u.matricula+'</div></div>
     <button class="btn-mini" onclick="apagarUser(\''+u.id+'\')"><span class="ic" data-ic="trash" data-s="14"></span></button></div>'
  ).join('')||'<div class="sub">Nenhum usuario</div>';`;

const newRenderAdmin = `  // Listar usuários com opção de alterar nível
  const usuarios=await getUsuarios();
  const roles=['operario','supervisor','admin','owner'];

  document.getElementById('adminUserList').innerHTML=usuarios.map(u=>{
    const podeAlterar=podeAlterarNivel(sess.user, u) && u.id!==sess.user.id;
    const selectNivel=podeAlterar
      ?'<select onchange="alterarNivelUsuario(\\''+u.id+'\\', this.value)" style="padding:6px;font-size:12px;margin:0;">'+
        roles.map(r=>'<option value="'+r+'" '+(u.role===r?'selected':'')+'>'+r+'</option>').join('')+
      '</select>'
      :'<span class="badge" style="background:'+(u.role==='owner'?'#fef3c7;color:#92400e':u.role==='admin'?'#dbeafe;color:#1e40af':'#dcfce7;color:#166534')+';">'+u.role+'</span>';

    return '<div class="hist-row">'+
      '<div style="flex:1;">'+
        '<b>'+u.nome+'</b>'+
        '<div class="sub">Matrícula: '+u.matricula+(u.nivel?' · Nível '+u.nivel:'')+'</div>'+
        (u.alteradoPor?'<div class="sub" style="font-size:10px;">Alterado por '+u.alteradoPor+'</div>':'')+
      '</div>'+
      '<div style="display:flex;gap:6px;align-items:center;">'+
        selectNivel+
        '<button class="btn-mini" onclick="apagarUser(\\''+u.id+'\\')"><span class="ic" data-ic="trash" data-s="14"></span></button>'+
      '</div>'+
    '</div>';
  }).join('')||'<div class="sub">Nenhum usuario</div>';

  renderIcons(document.getElementById('adminUserList'));`;

if(s.includes(oldRenderAdmin)){
  s = s.replace(oldRenderAdmin, newRenderAdmin);
  console.log('PATCH 4 OK: render admin com select de nível');
}

fs.writeFileSync(file, s);
console.log('PATCH HIERARQUIA COMPLETO!');
