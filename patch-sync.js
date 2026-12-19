
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. CONFIGURAÇÃO DO SERVIDOR
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= SYNC COM SERVIDOR ================= */
const API_URL = localStorage.getItem('tasukete_api_url') || 'http://localhost:3001/api';
let servidorOnline = false;

async function checkServidor(){
  try {
    const resp = await fetch(API_URL + '/health', {timeout: 5000});
    servidorOnline = resp.ok;
    console.log('Servidor:', servidorOnline ? 'ONLINE' : 'OFFLINE');
    return servidorOnline;
  } catch(e) {
    servidorOnline = false;
    console.log('Servidor: OFFLINE (modo local)');
    return false;
  }
}

async function syncProducaoServidor(registro){
  if(!servidorOnline) return false;
  try {
    const resp = await fetch(API_URL + '/producao', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        tipo: registro.tipo,
        pecaId: registro.pecaId,
        roboId: registro.robo,
        mesaId: registro.mesa,
        userId: registro.userId,
        comentario: registro.comentario,
        ponto: registro.ponto
      })
    });
    return resp.ok;
  } catch(e) {
    console.error('Erro ao sincronizar:', e);
    return false;
  }
}

async function syncLogsServidor(log){
  if(!servidorOnline) return false;
  try {
    // Logs ficam locais por enquanto (o servidor tem sua própria tabela)
    return true;
  } catch(e) {
    return false;
  }
}

// Verificar servidor ao carregar
checkServidor();

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 1 OK: configuração do servidor');
} else {
  console.log('PATCH 1: boot não encontrado');
}

// ==========================================
// 2. SINCRONIZAR PRODUÇÃO AO REGISTRAR
// ==========================================

const oldConfirmar = `  await dbPut('registros',editReg);
  await registrarLog('producao', editReg.tipo.toUpperCase()+' em '+editReg.pecaNome+' ('+editReg.robo+'/'+editReg.mesa+')', {tipo:editReg.tipo, peca:editReg.pecaNome});`;

const newConfirmar = `  await dbPut('registros',editReg);
  await registrarLog('producao', editReg.tipo.toUpperCase()+' em '+editReg.pecaNome+' ('+editReg.robo+'/'+editReg.mesa+')', {tipo:editReg.tipo, peca:editReg.pecaNome});

  // Sync com servidor (se online)
  const syncOk = await syncProducaoServidor(editReg);
  if(syncOk){
    editReg.sync = 'sincronizado';
    await dbPut('registros',editReg);
    console.log('Produção sincronizada com servidor');
  }`;

if(s.includes(oldConfirmar)){
  s = s.replace(oldConfirmar, newConfirmar);
  console.log('PATCH 2 OK: sync de produção');
} else {
  console.log('PATCH 2: confirmar não encontrado');
}

// ==========================================
// 3. CONFIGURAR URL DO SERVIDOR NO ADMIN
// ==========================================

const oldCfgApi = `<label>URL do servidor (sync — vazio = so offline)</label>
    <input id="cfgApi" placeholder="https://seu-tunnel.trycloudflare.com">`;

const newCfgApi = `<label>URL do servidor (sync — vazio = so offline)</label>
    <input id="cfgApi" placeholder="http://localhost:3001/api">
    <div class="sub" style="margin-top:4px;">Status: <span id="cfgStatus">verificando...</span></div>
    <button class="btn-mini" onclick="testarServidor()" style="margin-top:6px;">Testar conexão</button>`;

if(s.includes(oldCfgApi)){
  s = s.replace(oldCfgApi, newCfgApi);
  console.log('PATCH 3 OK: config servidor no admin');
} else {
  console.log('PATCH 3: cfg api não encontrado');
}

// ==========================================
// 4. FUNÇÃO TESTAR SERVIDOR
// ==========================================

const oldSalvarConfig = `async function salvarConfig(){
  await cfgSet('api',document.getElementById('cfgApi').value.trim());`;

const newSalvarConfig = `async function testarServidor(){
  const url=document.getElementById('cfgApi').value.trim()||'http://localhost:3001/api';
  localStorage.setItem('tasukete_api_url',url);
  const online=await checkServidor();
  document.getElementById('cfgStatus').textContent=online?'ONLINE ✅':'OFFLINE ❌';
  document.getElementById('cfgStatus').style.color=online?'#16a34a':'#dc2626';
  toast(online?'Servidor conectado!':'Servidor offline');
}

async function salvarConfig(){
  await cfgSet('api',document.getElementById('cfgApi').value.trim());
  localStorage.setItem('tasukete_api_url',document.getElementById('cfgApi').value.trim());`;

if(s.includes(oldSalvarConfig)){
  s = s.replace(oldSalvarConfig, newSalvarConfig);
  console.log('PATCH 4 OK: testar servidor');
} else {
  console.log('PATCH 4: salvar config não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH SYNC COMPLETO!');
