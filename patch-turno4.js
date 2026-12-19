
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. ADICIONAR CARD DO PARCEIRO NA TELA DE PRODUÇÃO
// ==========================================

const oldContadorTop = `<div class="meta-bar">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div class="meta-num" id="metaNum">0 / —</div>
      <div class="sub" id="turnoLbl" style="margin:0;text-align:right"></div>
    </div>
    <div class="meta-track"><div class="meta-fill" id="metaFill"></div></div>
    <div class="sub" id="metaPct" style="margin-top:4px"></div>
  </div>`;

const newContadorTop = `<div class="meta-bar">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div class="meta-num" id="metaNum">0 / —</div>
      <div class="sub" id="turnoLbl" style="margin:0;text-align:right"></div>
    </div>
    <div class="meta-track"><div class="meta-fill" id="metaFill"></div></div>
    <div class="sub" id="metaPct" style="margin-top:4px"></div>
  </div>

  <!-- CARD DO PARCEIRO -->
  <div class="card" id="cardParceiro" style="display:none;border-left:4px solid var(--orange);">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;">Parceiro de turno</div>
        <div style="font-weight:bold;font-size:16px;" id="parceiroNome">—</div>
        <div class="sub" id="parceiroInfo" style="margin:2px 0 0;">—</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;color:var(--mut);">Produção dele</div>
        <div style="font-weight:bold;font-size:20px;color:var(--orange);" id="parceiroProducao">0</div>
        <div class="sub" id="parceiroStatus" style="margin:0;">—</div>
      </div>
    </div>
  </div>`;

if(s.includes(oldContadorTop)){
  s = s.replace(oldContadorTop, newContadorTop);
  console.log('PATCH 1 OK: card do parceiro');
} else {
  console.log('PATCH 1: contador top não encontrado');
}

// ==========================================
// 2. ADICIONAR BOTÃO INTERVALO
// ==========================================

const oldContadorGrid = `<div class="contador-grid">
    <button class="c-boa" onclick="registrar('boa')"><span class="ic" data-ic="check" data-s="30"></span>BOA</button>
    <button class="c-def" onclick="registrar('defeito')"><span class="ic" data-ic="x" data-s="30"></span>DEFEITO</button>
    <button class="c-ret" onclick="registrar('retrabalho')"><span class="ic" data-ic="rotate" data-s="30"></span>RETRABALHO</button>
    <button class="c-par" onclick="registrar('parada')"><span class="ic" data-ic="pause" data-s="30"></span>PARADA</button>
  </div>`;

const newContadorGrid = `<div class="contador-grid">
    <button class="c-boa" onclick="registrar('boa')"><span class="ic" data-ic="check" data-s="30"></span>BOA</button>
    <button class="c-def" onclick="registrar('defeito')"><span class="ic" data-ic="x" data-s="30"></span>DEFEITO</button>
    <button class="c-ret" onclick="registrar('retrabalho')"><span class="ic" data-ic="rotate" data-s="30"></span>RETRABALHO</button>
    <button class="c-par" onclick="registrar('parada')"><span class="ic" data-ic="pause" data-s="30"></span>PARADA</button>
    <button class="c-int" onclick="toggleIntervalo()" style="background:#3b82f6;grid-column:span 2;"><span class="ic" data-ic="coffee" data-s="30"></span><span id="btnIntervaloTxt">INTERVALO</span></button>
  </div>`;

if(s.includes(oldContadorGrid)){
  s = s.replace(oldContadorGrid, newContadorGrid);
  console.log('PATCH 2 OK: botão INTERVALO');
} else {
  console.log('PATCH 2: contador grid não encontrado');
}

// ==========================================
// 3. FUNÇÕES: PARCEIRO + INTERVALO
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= PARCEIRO + INTERVALO ================= */
let parceiroInfo=null;
let emIntervalo=false;
let intervaloInicio=null;

async function atualizarInfoParceiro(){
  if(!sess)return;

  const turno=await getTurnoAberto();
  if(!turno){
    document.getElementById('cardParceiro').style.display='none';
    return;
  }

  const parceiros=await detectarParceiros(turno.id,sess.user.id);
  if(parceiros.length>0){
    const p=parceiros[0];
    parceiroInfo=p;
    document.getElementById('cardParceiro').style.display='block';
    document.getElementById('parceiroNome').textContent=p.nome;
    document.getElementById('parceiroInfo').textContent=p.role+' · Matrícula: '+p.matricula;

    // Buscar produção do parceiro
    const regs=await dbAll('registros');
    const hoje=new Date().toISOString().slice(0,10);
    const producaoParceiro=regs.filter(r=>r.dia===hoje&&r.userId===p.id&&r.tipo==='boa').length;
    document.getElementById('parceiroProducao').textContent=producaoParceiro;

    // Status do parceiro
    const turnoRegs=await dbAll('turno_usuarios');
    const regParceiro=turnoRegs.find(r=>r.turno_id===turno.id&&r.usuario_id===p.id);
    if(regParceiro){
      if(regParceiro.status==='intervalo'){
        document.getElementById('parceiroStatus').textContent='EM INTERVALO';
        document.getElementById('parceiroStatus').style.color='#3b82f6';
      } else if(regParceiro.status==='ativo'){
        document.getElementById('parceiroStatus').textContent='PRODUZINDO';
        document.getElementById('parceiroStatus').style.color='#16a34a';
      }
    }
  } else {
    document.getElementById('cardParceiro').style.display='none';
    parceiroInfo=null;
  }
}

async function toggleIntervalo(){
  if(!sess)return;

  const turno=await getTurnoAberto();
  if(!turno)return;

  const turnoRegs=await dbAll('turno_usuarios');
  const reg=turnoRegs.find(r=>r.turno_id===turno.id&&r.usuario_id===sess.user.id&&!r.logout_at);

  if(!emIntervalo){
    // Entrar em intervalo
    emIntervalo=true;
    intervaloInicio=Date.now();
    document.getElementById('btnIntervaloTxt').textContent='VOLTAR';
    toast('Intervalo iniciado');
    vib(50);

    if(reg){
      reg.status='intervalo';
      await dbPut('turno_usuarios',reg);
    }

    await registrarLog('intervalo', sess.user.nome+' foi pro intervalo', {turnoId:turno.id});
  } else {
    // Sair do intervalo
    emIntervalo=false;
    const duracaoMin=Math.round((Date.now()-intervaloInicio)/60000);
    document.getElementById('btnIntervaloTxt').textContent='INTERVALO';
    toast('Voltou ao trabalho ('+duracaoMin+'min de intervalo)');
    vib(50);

    if(reg){
      reg.status='ativo';
      if(!reg.intervalos)reg.intervalos=[];
      reg.intervalos.push({inicio:intervaloInicio,fim:Date.now(),duracao:duracaoMin});
      await dbPut('turno_usuarios',reg);
    }

    await registrarLog('intervalo', sess.user.nome+' voltou do intervalo ('+duracaoMin+'min)', {turnoId:turno.id,duracao:duracaoMin});
    intervaloInicio=null;
  }

  await atualizarInfoParceiro();
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 3 OK: funções parceiro + intervalo');
} else {
  console.log('PATCH 3: boot não encontrado');
}

// ==========================================
// 4. ATUALIZAR INFO DO PARCEIRO AO ABRIR PRODUÇÃO
// ==========================================

const oldStartProducao = `function startProducao(){
  if(!sess.robo||!sess.mesa||!sess.peca){toast('Selecione ROBO + MESA + PECA');vib([80,50,80]);return}
  document.getElementById('cTitulo').textContent=sess.peca.nome;
  document.getElementById('cUserName').textContent=sess.user.nome;
  document.getElementById('turnoLbl').textContent=sess.robo+' / '+sess.mesa+' / '+turnoAtual();
  show('v-contador');refreshContador();
}`;

const newStartProducao = `async function startProducao(){
  if(!sess.robo||!sess.mesa||!sess.peca){toast('Selecione ROBO + MESA + PECA');vib([80,50,80]);return}
  document.getElementById('cTitulo').textContent=sess.peca.nome;
  document.getElementById('cUserName').textContent=sess.user.nome;
  document.getElementById('turnoLbl').textContent=sess.robo+' / '+sess.mesa+' / '+turnoAtual();
  show('v-contador');refreshContador();
  await atualizarInfoParceiro();
}`;

if(s.includes(oldStartProducao)){
  s = s.replace(oldStartProducao, newStartProducao);
  console.log('PATCH 4 OK: startProducao com parceiro');
} else {
  console.log('PATCH 4: startProducao não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH TURNO 4 COMPLETO!');
