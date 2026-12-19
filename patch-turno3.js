
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. STORE turnos E turno_usuarios NO IndexedDB
// ==========================================

const oldStore = "if(!d.objectStoreNames.contains('logs')) d.createObjectStore('logs',{keyPath:'id'});";
const newStore = `if(!d.objectStoreNames.contains('logs')) d.createObjectStore('logs',{keyPath:'id'});
    if(!d.objectStoreNames.contains('turnos')) d.createObjectStore('turnos',{keyPath:'id'});
    if(!d.objectStoreNames.contains('turno_usuarios')) d.createObjectStore('turno_usuarios',{keyPath:'id'});`;

if(s.includes(oldStore) && !s.includes("createObjectStore('turnos'")){
  s = s.replace(oldStore, newStore);
  console.log('PATCH 1 OK: stores turnos adicionadas');
} else {
  console.log('PATCH 1: stores já existem ou padrão não encontrado');
}

// Incrementar versão do DB pra 5
const oldVersion = "indexedDB.open('tasukete',4)";
const newVersion = "indexedDB.open('tasukete',5)";
if(s.includes(oldVersion)){
  s = s.replace(oldVersion, newVersion);
  console.log('DB versão atualizada para 5');
}

// ==========================================
// 2. FUNÇÕES DE TURNO
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= SISTEMA DE TURNOS ================= */
function getTurnoAtual(){
  const h=new Date().getHours();
  if(h>=6&&h<14)return{tipo:'matutino',inicio:6,fim:14};
  if(h>=14&&h<22)return{tipo:'vespertino',inicio:14,fim:22};
  return{tipo:'noturno',inicio:22,fim:6};
}

async function getTurnoAberto(){
  const turnos=await dbAll('turnos');
  const hoje=new Date().toISOString().slice(0,10);
  const turnoInfo=getTurnoAtual();
  return turnos.find(t=>t.data===hoje&&t.tipo===turnoInfo.tipo&&t.status==='aberto');
}

async function criarTurno(){
  const turnoInfo=getTurnoAtual();
  const hoje=new Date().toISOString().slice(0,10);
  const turno={
    id:uuid(),
    data:hoje,
    tipo:turnoInfo.tipo,
    inicio:Date.now(),
    fim:null,
    status:'aberto',
    usuarios:[]
  };
  await dbPut('turnos',turno);
  console.log('[TURNO] Criado:',turno.tipo,hoje);
  return turno;
}

async function registrarUsuarioNoTurno(turnoId,usuarioId){
  const registro={
    id:uuid(),
    turno_id:turnoId,
    usuario_id:usuarioId,
    login_at:Date.now(),
    logout_at:null,
    status:'ativo',
    intervalos:[],
    fim_turno_solicitado:false
  };
  await dbPut('turno_usuarios',registro);
  console.log('[TURNO] Usuário registrado no turno');
  return registro;
}

async function getUsuariosAtivosNoTurno(turnoId){
  const regs=await dbAll('turno_usuarios');
  const usuarios=await getUsuarios();
  return regs
    .filter(r=>r.turno_id===turnoId&&r.status==='ativo'&&!r.logout_at)
    .map(r=>{
      const u=usuarios.find(x=>x.id===r.usuario_id);
      return u?{...u,registro_id:r.id,login_at:r.login_at}:null;
    })
    .filter(Boolean);
}

async function detectarParceiros(turnoId,usuarioAtualId){
  const ativos=await getUsuariosAtivosNoTurno(turnoId);
  const parceiros=ativos.filter(u=>u.id!==usuarioAtualId);
  return parceiros;
}

async function solicitarFimTurno(turnoId,usuarioId){
  const regs=await dbAll('turno_usuarios');
  const reg=regs.find(r=>r.turno_id===turnoId&&r.usuario_id===usuarioId&&!r.logout_at);
  if(reg){
    reg.fim_turno_solicitado=true;
    reg.fim_turno_at=Date.now();
    await dbPut('turno_usuarios',reg);
  }

  // Verificar se todos solicitaram
  const todos=regs.filter(r=>r.turno_id===turnoId&&!r.logout_at);
  const todosSolicitaram=todos.every(r=>r.fim_turno_solicitado);

  if(todosSolicitaram&&todos.length>0){
    // Encerrar turno
    const turnos=await dbAll('turnos');
    const turno=turnos.find(t=>t.id===turnoId);
    if(turno){
      turno.status='fechado';
      turno.fim=Date.now();
      await dbPut('turnos',turno);
      console.log('[TURNO] Turno encerrado:',turno.tipo);
    }
    return true; // Turno encerrado
  }
  return false; // Aguardando outros
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções de turno');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. INTEGRAR TURNO NO LOGIN
// ==========================================

const oldLoginSuccess = `    // Registrar log de login com device info
    const deviceInfo = await getDeviceFingerprint();
    const ip = await getIPAddress();
    await registrarLog('login', user.nome+' entrou no sistema', {
      userId:user.id, 
      matricula:user.matricula,
      deviceFingerprint: deviceInfo.fingerprint,
      deviceDados: deviceInfo.dados,
      ip: ip
    });`;

const newLoginSuccess = `    // Registrar log de login com device info
    const deviceInfo = await getDeviceFingerprint();
    const ip = await getIPAddress();
    await registrarLog('login', user.nome+' entrou no sistema', {
      userId:user.id, 
      matricula:user.matricula,
      deviceFingerprint: deviceInfo.fingerprint,
      deviceDados: deviceInfo.dados,
      ip: ip
    });

    // SISTEMA DE TURNOS: Registrar usuário no turno
    let turno=await getTurnoAberto();
    if(!turno){
      turno=await criarTurno();
    }
    await registrarUsuarioNoTurno(turno.id,user.id);

    // Detectar parceiros
    const parceiros=await detectarParceiros(turno.id,user.id);
    if(parceiros.length>0){
      toast('Parceiro no turno: '+parceiros[0].nome);
      await registrarLog('parceria', 'Parceria detectada: '+user.nome+' + '+parceiros[0].nome, {
        turnoId:turno.id,
        parceiros:[user.id,parceiros[0].id]
      });
    }`;

if(s.includes(oldLoginSuccess)){
  s = s.replace(oldLoginSuccess, newLoginSuccess);
  console.log('PATCH 3 OK: turno integrado no login');
} else {
  console.log('PATCH 3: login success não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH TURNO 3 COMPLETO!');
