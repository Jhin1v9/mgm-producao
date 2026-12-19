
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. FUNÇÃO: Coletar fingerprint do dispositivo
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= DEVICE FINGERPRINT ================= */
async function getDeviceFingerprint(){
  try {
    // Canvas fingerprint
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Tasukete Robots fingerprint', 2, 2);
    const canvasData = canvas.toDataURL();

    // Dados do dispositivo
    const dados = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      screen: screen.width + 'x' + screen.height,
      cores: navigator.hardwareConcurrency || 'unknown',
      memoria: navigator.deviceMemory || 'unknown',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      idioma: navigator.language,
      canvas: canvasData.slice(-50) // últimos 50 chars do hash
    };

    // Gerar hash simples
    const str = JSON.stringify(dados);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }

    return {
      fingerprint: 'dev_' + Math.abs(hash).toString(36),
      dados: dados
    };
  } catch(e) {
    return { fingerprint: 'dev_unknown', dados: {} };
  }
}

async function getIPAddress(){
  try {
    // Tentar pegar IP público via API gratuita
    const resp = await fetch('https://api.ipify.org?format=json', {timeout: 5000});
    const data = await resp.json();
    return data.ip;
  } catch(e) {
    // Fallback: IP local via WebRTC
    try {
      const pc = new RTCPeerConnection({iceServers: []});
      pc.createDataChannel('');
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      return new Promise((resolve) => {
        pc.onicecandidate = (ice) => {
          if (!ice || !ice.candidate || !ice.candidate.candidate) {
            resolve('local_unknown');
            return;
          }
          const ipMatch = ice.candidate.candidate.match(/(\d+\.\d+\.\d+\.\d+)/);
          resolve(ipMatch ? ipMatch[1] : 'local_unknown');
          pc.close();
        };
        setTimeout(() => resolve('local_timeout'), 3000);
      });
    } catch(e2) {
      return 'unknown';
    }
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 1 OK: funções de fingerprint e IP');
} else {
  console.log('PATCH 1: boot não encontrado');
}

// ==========================================
// 2. LOGS DE LOGIN FALHO + SUCESSO COM DEVICE INFO
// ==========================================

const oldLoginNotFound = `  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();
    const mi=document.getElementById('matriculaInput');
    if(mi)mi.value='';
    return;
  }`;

const newLoginNotFound = `  if(!user){
    document.getElementById('loginMsg').textContent='Matrícula não encontrada';
    vib([80,50,80]);pinBuf='';pinRender();
    const mi=document.getElementById('matriculaInput');
    if(mi)mi.value='';

    // Log de login falho
    const deviceInfo = await getDeviceFingerprint();
    const ip = await getIPAddress();
    await registrarLog('login_falho', 'Tentativa de login com matrícula: ' + matricula, {
      matriculaTentada: matricula,
      motivo: 'Matrícula não encontrada',
      deviceFingerprint: deviceInfo.fingerprint,
      deviceDados: deviceInfo.dados,
      ip: ip
    });
    return;
  }`;

if(s.includes(oldLoginNotFound)){
  s = s.replace(oldLoginNotFound, newLoginNotFound);
  console.log('PATCH 2 OK: log de login falho (matrícula não encontrada)');
} else {
  console.log('PATCH 2: login not found não encontrado');
}

// Log de usuário desativado
const oldUserInactive = `  if(!user.ativo){
    document.getElementById('loginMsg').textContent='Usuário desativado';
    vib([80,50,80]);pinBuf='';pinRender();
    return;
  }`;

const newUserInactive = `  if(!user.ativo){
    document.getElementById('loginMsg').textContent='Usuário desativado';
    vib([80,50,80]);pinBuf='';pinRender();

    // Log de login falho (usuário desativado)
    const deviceInfo = await getDeviceFingerprint();
    const ip = await getIPAddress();
    await registrarLog('login_falho', 'Tentativa de login com usuário desativado: ' + user.nome, {
      matriculaTentada: matricula,
      motivo: 'Usuário desativado',
      deviceFingerprint: deviceInfo.fingerprint,
      deviceDados: deviceInfo.dados,
      ip: ip
    });
    return;
  }`;

if(s.includes(oldUserInactive)){
  s = s.replace(oldUserInactive, newUserInactive);
  console.log('PATCH 3 OK: log de login falho (usuário desativado)');
} else {
  console.log('PATCH 3: user inactive não encontrado');
}

// Log de login bem-sucedido com device info
const oldLoginSuccess = `    // Registrar log de login
    await registrarLog('login', user.nome+' entrou no sistema', {userId:user.id, matricula:user.matricula});`;

const newLoginSuccess = `    // Registrar log de login com device info
    const deviceInfo = await getDeviceFingerprint();
    const ip = await getIPAddress();
    await registrarLog('login', user.nome+' entrou no sistema', {
      userId:user.id, 
      matricula:user.matricula,
      deviceFingerprint: deviceInfo.fingerprint,
      deviceDados: deviceInfo.dados,
      ip: ip
    });`;

if(s.includes(oldLoginSuccess)){
  s = s.replace(oldLoginSuccess, newLoginSuccess);
  console.log('PATCH 4 OK: log de login com device info');
} else {
  console.log('PATCH 4: login success não encontrado');
}

// ==========================================
// 3. LOG DE DURAÇÃO DE SESSÃO NO LOGOUT
// ==========================================

const oldLogout = `function logout(){
  if(sess){
    registrarLog('logout', sess.user.nome+' saiu do sistema', {userId:sess.user.id});
  }
  sess=null;selUser=null;show('v-login');renderUserList();
}`;

const newLogout = `function logout(){
  if(sess){
    // Calcular duração da sessão
    const sessData = JSON.parse(localStorage.getItem('tasukete_sess')||'{}');
    const loginTime = sessData.ts || Date.now();
    const logoutTime = Date.now();
    const duracaoMs = logoutTime - loginTime;
    const duracaoMin = Math.round(duracaoMs / 60000);
    const duracaoHoras = Math.floor(duracaoMin / 60);
    const duracaoMinResto = duracaoMin % 60;
    const duracaoStr = duracaoHoras > 0 ? duracaoHoras+'h '+duracaoMinResto+'min' : duracaoMin+'min';

    registrarLog('logout', sess.user.nome+' saiu do sistema (duração: '+duracaoStr+')', {
      userId:sess.user.id,
      duracaoMin: duracaoMin,
      duracaoStr: duracaoStr
    });

    // Limpar sessão do localStorage
    localStorage.removeItem('tasukete_sess');
  }
  sess=null;selUser=null;show('v-login');renderUserList();
}`;

if(s.includes(oldLogout)){
  s = s.replace(oldLogout, newLogout);
  console.log('PATCH 5 OK: log de logout com duração');
} else {
  console.log('PATCH 5: logout não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH TURNO 2 COMPLETO!');
