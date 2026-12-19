
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// CORREÇÃO 1: XSS — Sanitizar innerHTML
// ==========================================

const oldRenderLogs = `  div.innerHTML=logs.map(l=>{`;

const newRenderLogs = `  // Sanitizar dados do usuário pra evitar XSS
  const sanitize = (str) => String(str || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  div.innerHTML=logs.map(l=>{`;

if(s.includes(oldRenderLogs)){
  s = s.replace(oldRenderLogs, newRenderLogs);
  console.log('CORREÇÃO 1 OK: sanitização XSS no renderLogs');
}

// Aplicar sanitize nos dados do log
const oldLogData = `    return '<div class="hist-row" style="border-left:3px solid '+badgeColor+';">' +
      '<div style="flex:1;">' +
        '<b>'+l.userNome+'</b> · <span style="color:'+badgeColor+';font-weight:bold;">'+l.tipo+'</span><br>' +
        '<span class="sub">'+l.descricao+'</span><br>' +
        '<span class="sub">'+l.dia+' '+l.hora+'</span>' +
        deviceInfo +
      '</div>' +
    '</div>';`;

const newLogData = `    return '<div class="hist-row" style="border-left:3px solid '+badgeColor+';">' +
      '<div style="flex:1;">' +
        '<b>'+sanitize(l.userNome)+'</b> · <span style="color:'+badgeColor+';font-weight:bold;">'+sanitize(l.tipo)+'</span><br>' +
        '<span class="sub">'+sanitize(l.descricao)+'</span><br>' +
        '<span class="sub">'+sanitize(l.dia)+' '+sanitize(l.hora)+'</span>' +
        deviceInfo +
      '</div>' +
    '</div>';`;

if(s.includes(oldLogData)){
  s = s.replace(oldLogData, newLogData);
  console.log('CORREÇÃO 1b OK: dados sanitizados');
}

// ==========================================
// CORREÇÃO 2: Divisão por zero no ritmo
// ==========================================

const oldRitmo = `    const ritmo=tempoProdutivoMin>0?(boas/(tempoProdutivoMin/60)).toFixed(1):0;`;

const newRitmo = `    const ritmo=tempoProdutivoMin>0?Math.max(0,(boas/(tempoProdutivoMin/60))).toFixed(1):0;`;

if(s.includes(oldRitmo)){
  s = s.replace(oldRitmo, newRitmo);
  console.log('CORREÇÃO 2 OK: divisão por zero protegida');
}

// ==========================================
// CORREÇÃO 3: Timeout no fim de turno
// ==========================================

const oldFimTurno = `  const encerrado=await solicitarFimTurno(turno.id,sess.user.id);`;

const newFimTurno = `  const encerrado=await solicitarFimTurno(turno.id,sess.user.id);

  // Timeout: se parceiro não confirmar em 5min, perguntar se quer forçar
  if(!encerrado){
    setTimeout(async ()=>{
      const confirmar=confirm('Seu parceiro não confirmou fim de turno. Deseja encerrar mesmo assim?');
      if(confirmar){
        const turnos=await dbAll('turnos');
        const t=turnos.find(x=>x.id===turno.id);
        if(t){
          t.status='fechado';
          t.fim=Date.now();
          await dbPut('turnos',t);
          toast('Turno encerrado forçadamente');
          await registrarLog('fim_turno_forcado', sess.user.nome+' forçou fim de turno', {turnoId:turno.id});
          logout();
        }
      }
    }, 5*60*1000); // 5 minutos
  }`;

if(s.includes(oldFimTurno)){
  s = s.replace(oldFimTurno, newFimTurno);
  console.log('CORREÇÃO 3 OK: timeout no fim de turno');
}

fs.writeFileSync(file, s);
console.log('CORREÇÕES CRÍTICAS APLICADAS!');
