
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Atualizar renderLogs pra mostrar IP e device
const oldRenderLogs = `async function renderLogs(){
  const logs=(await getLogs()).sort((a,b)=>b.ts-a.ts).slice(0,100);
  const div=document.getElementById('logsList');
  if(!logs.length){
    div.innerHTML='<div class="sub">Nenhum log registrado ainda.</div>';
    return;
  }
  div.innerHTML=logs.map(l=>
    '<div class="hist-row">' +
      '<div style="flex:1;">' +
        '<b>'+l.userNome+'</b> · '+l.tipo+'<br>' +
        '<span class="sub">'+l.descricao+'</span><br>' +
        '<span class="sub">'+l.dia+' '+l.hora+'</span>' +
      '</div>' +
    '</div>'
  ).join('');
}`;

const newRenderLogs = `async function renderLogs(){
  const logs=(await getLogs()).sort((a,b)=>b.ts-a.ts).slice(0,100);
  const div=document.getElementById('logsList');
  if(!logs.length){
    div.innerHTML='<div class="sub">Nenhum log registrado ainda.</div>';
    return;
  }
  div.innerHTML=logs.map(l=>{
    let deviceInfo='';
    if(l.dados && l.dados.deviceFingerprint){
      deviceInfo='<br><span class="sub" style="color:#9ca3af;font-size:10px;">📱 '+l.dados.deviceFingerprint;
      if(l.dados.ip) deviceInfo+=' · IP: '+l.dados.ip;
      deviceInfo+='</span>';
    }
    let badgeColor='#6b7280';
    if(l.tipo==='login') badgeColor='#16a34a';
    if(l.tipo==='login_falho') badgeColor='#dc2626';
    if(l.tipo==='logout') badgeColor='#9ca3af';
    if(l.tipo==='producao') badgeColor='#e87722';

    return '<div class="hist-row" style="border-left:3px solid '+badgeColor+';">' +
      '<div style="flex:1;">' +
        '<b>'+l.userNome+'</b> · <span style="color:'+badgeColor+';font-weight:bold;">'+l.tipo+'</span><br>' +
        '<span class="sub">'+l.descricao+'</span><br>' +
        '<span class="sub">'+l.dia+' '+l.hora+'</span>' +
        deviceInfo +
      '</div>' +
    '</div>';
  }).join('');
}`;

if(s.includes(oldRenderLogs)){
  s = s.replace(oldRenderLogs, newRenderLogs);
  console.log('PATCH OK: renderLogs com IP e device');
} else {
  console.log('PATCH: renderLogs não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGS UI COMPLETO!');
