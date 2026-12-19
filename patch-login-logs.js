
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Substituir a função login() por uma versão com logs detalhados
const startIdx = s.indexOf('async function login(){');
const endIdx = s.indexOf('function logout(){', startIdx);

if(startIdx !== -1 && endIdx !== -1){
  const newLogin = `async function login(){
  console.log('[LOGIN] Iniciando login...');
  let matricula=pinBuf;
  console.log('[LOGIN] pinBuf:', matricula);

  if(!matricula||matricula.length<1){
    toast('Digite sua matrícula');
    document.getElementById('loginMsg').textContent='Digite sua matrícula';
    return;
  }

  // Normalizar: remover zeros à esquerda e espaços
  matricula=String(matricula).replace(/^0+/, '').trim();
  console.log('[LOGIN] matricula normalizada:', matricula);

  const usuarios=await getUsuarios();
  console.log('[LOGIN] usuários no banco:', usuarios.length);

  const user=usuarios.find(u=>String(u.matricula).replace(/^0+/, '')===matricula);
  console.log('[LOGIN] usuário encontrado:', user ? user.nome : 'NENHUM');

  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();
    const mi=document.getElementById('matriculaInput');
    if(mi)mi.value='';
    return;
  }

  if(!user.ativo){
    document.getElementById('loginMsg').textContent='Usuário desativado';
    vib([80,50,80]);pinBuf='';pinRender();
    return;
  }

  try {
    console.log('[LOGIN] Logando usuário:', user.nome);
    sess={user:user,robo:null,mesa:null,peca:null};
    document.getElementById('loginMsg').textContent='';
    pinClear();

    // Salvar sessão no localStorage pra não perder
    localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));

    document.getElementById('setupUserName').textContent=sess.user.nome;
    document.getElementById('btnAdmin').style.display=(sess.user.role==='supervisor'||sess.user.role==='admin'||sess.user.role==='owner')?'flex':'none';

    console.log('[LOGIN] Renderizando setup...');
    await renderSetup();
    console.log('[LOGIN] Mostrando v-setup...');
    show('v-setup');
    vib(50);
    toast('Bem-vindo, '+sess.user.nome.split(' ')[0]+'!');

    // Registrar log de login
    await registrarLog('login', user.nome+' entrou no sistema', {userId:user.id, matricula:user.matricula});

  } catch(e) {
    console.error('[LOGIN] ERRO:', e);
    document.getElementById('loginMsg').textContent='Erro ao entrar: '+e.message;
    toast('Erro ao entrar. Tente novamente.');
    pinBuf='';pinRender();
  }
}

`;

  s = s.slice(0, startIdx) + newLogin + s.slice(endIdx);
  console.log('PATCH LOGIN OK');
} else {
  console.log('PATCH LOGIN: função não encontrada');
}

// Adicionar função de logs
const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= LOGS ================= */
async function registrarLog(tipo, descricao, dados={}){
  try {
    const log={
      id:uuid(),
      tipo,
      descricao,
      dados,
      userId: sess ? sess.user.id : (dados.userId || null),
      userNome: sess ? sess.user.nome : (dados.userNome || 'Sistema'),
      ts: Date.now(),
      dia: hoje(),
      hora: new Date().toLocaleTimeString('pt-BR')
    };
    await dbPut('logs', log);
    console.log('[LOG]', tipo, descricao);
  } catch(e) {
    console.error('[LOG] Erro ao salvar log:', e);
  }
}

async function getLogs(){
  return dbAll('logs');
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH LOGS OK');
} else {
  console.log('PATCH LOGS: boot não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGIN+LOGS COMPLETO!');
