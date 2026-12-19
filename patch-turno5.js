
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. TELA DE RELATÓRIO DO TURNO
// ==========================================

const oldViewsEnd = `<!-- LOGS DO SISTEMA -->`;

const newViewsEnd = `<!-- RELATÓRIO DO TURNO -->
<div class="view" id="v-relatorio">
  <div class="topbar">
    <button class="btn-mini" onclick="show('v-contador')"><span class="ic" data-ic="back"></span>Voltar</button>
    <h1>Relatório do Turno</h1>
  </div>
  <div class="card">
    <div id="relatorioContent"></div>
    <button class="btn-big btn-green" style="margin-top:12px;" onclick="exportarRelatorioCSV()">
      <span class="ic" data-ic="download"></span>Exportar CSV
    </button>
  </div>
</div>

<!-- LOGS DO SISTEMA -->`;

if(s.includes(oldViewsEnd)){
  s = s.replace(oldViewsEnd, newViewsEnd);
  console.log('PATCH 1 OK: tela de relatório');
} else {
  console.log('PATCH 1: views não encontradas');
}

// ==========================================
// 2. FUNÇÃO: GERAR RELATÓRIO DO TURNO
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= RELATÓRIO DO TURNO ================= */
async function gerarRelatorioTurno(){
  if(!sess)return null;

  const turno=await getTurnoAberto();
  if(!turno)return null;

  const hoje=new Date().toISOString().slice(0,10);
  const regs=await dbAll('registros');
  const turnoRegs=await dbAll('turno_usuarios');
  const usuarios=await getUsuarios();

  // Buscar todos os usuários do turno
  const usuariosTurno=turnoRegs
    .filter(r=>r.turno_id===turno.id)
    .map(r=>{
      const u=usuarios.find(x=>x.id===r.usuario_id);
      return u?{...u,registro:r}:null;
    })
    .filter(Boolean);

  // Calcular métricas por usuário
  const metricas=usuariosTurno.map(u=>{
    const producoes=regs.filter(r=>r.dia===hoje&&r.userId===u.id);
    const boas=producoes.filter(r=>r.tipo==='boa').length;
    const defeitos=producoes.filter(r=>r.tipo==='defeito').length;
    const retrabalhos=producoes.filter(r=>r.tipo==='retrabalho').length;
    const paradas=producoes.filter(r=>r.tipo==='parada').length;

    // Tempo produtivo
    const loginTime=u.registro.login_at;
    const logoutTime=u.registro.logout_at||Date.now();
    const tempoTotalMs=logoutTime-loginTime;
    const tempoTotalMin=Math.round(tempoTotalMs/60000);

    // Intervalos
    const intervalos=u.registro.intervalos||[];
    const tempoIntervalosMin=intervalos.reduce((sum,i)=>sum+(i.duracao||0),0);

    // Tempo produtivo = total - intervalos
    const tempoProdutivoMin=tempoTotalMin-tempoIntervalosMin;
    const tempoProdutivoHoras=Math.floor(tempoProdutivoMin/60);
    const tempoProdutivoMinResto=tempoProdutivoMin%60;
    const tempoProdutivoStr=tempoProdutivoHoras>0?tempoProdutivoHoras+'h '+tempoProdutivoMinResto+'min':tempoProdutivoMin+'min';

    // Ritmo (peças por hora)
    const ritmo=tempoProdutivoMin>0?(boas/(tempoProdutivoMin/60)).toFixed(1):0;

    // Tempo por peça (minutos)
    const tempoPorPeca=boas>0?(tempoProdutivoMin/boas).toFixed(1):0;

    return {
      nome:u.nome,
      matricula:u.matricula,
      role:u.role,
      login_at:loginTime,
      logout_at:logoutTime,
      boas,defeitos,retrabalhos,paradas,
      tempoTotalMin,
      tempoIntervalosMin,
      intervalos:intervalos.length,
      tempoProdutivoMin,
      tempoProdutivoStr,
      ritmo,
      tempoPorPeca
    };
  });

  // Métricas da mesa (produção conjunta)
  const producoesMesa=regs.filter(r=>r.dia===hoje&&r.mesaId===sess.mesaId);
  const totalMesa=producoesMesa.filter(r=>r.tipo==='boa').length;
  const metaMesa=sess.peca.meta||0;
  const pctMesa=metaMesa>0?Math.round((totalMesa/metaMesa)*100):0;

  return {
    turno,
    data:hoje,
    usuarios:metricas,
    mesa:{
      nome:sess.mesa,
      total:totalMesa,
      meta:metaMesa,
      pct:pctMesa
    }
  };
}

async function mostrarRelatorio(){
  const rel=await gerarRelatorioTurno();
  if(!rel){
    toast('Nenhum turno aberto');
    return;
  }

  const div=document.getElementById('relatorioContent');

  let html='<div style="margin-bottom:16px;">';
  html+='<div style="font-size:18px;font-weight:bold;">Turno '+rel.turno.tipo+'</div>';
  html+='<div class="sub">Data: '+rel.data+'</div>';
  html+='</div>';

  // Por usuário
  for(const u of rel.usuarios){
    html+='<div style="background:#f9fafb;border-radius:8px;padding:12px;margin-bottom:12px;">';
    html+='<div style="font-weight:bold;font-size:16px;margin-bottom:8px;">👤 '+u.nome+'</div>';
    html+='<div class="sub">Matrícula: '+u.matricula+' · '+u.role+'</div>';
    html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;font-size:13px;">';
    html+='<div>✅ Boas: <b>'+u.boas+'</b></div>';
    html+='<div>❌ Defeitos: <b>'+u.defeitos+'</b></div>';
    html+='<div>🔄 Retrabalhos: <b>'+u.retrabalhos+'</b></div>';
    html+='<div>⏸️ Paradas: <b>'+u.paradas+'</b></div>';
    html+='<div>⏱️ Tempo produtivo: <b>'+u.tempoProdutivoStr+'</b></div>';
    html+='<div>📊 Ritmo: <b>'+u.ritmo+' peças/hora</b></div>';
    html+='<div>⏲️ Tempo/peça: <b>'+u.tempoPorPeca+' min</b></div>';
    html+='<div>☕ Intervalos: <b>'+u.intervalos+' ('+u.tempoIntervalosMin+'min)</b></div>';
    html+='</div>';
    html+='</div>';
  }

  // Mesa conjunta
  html+='<div style="background:#fff5eb;border-radius:8px;padding:12px;border-left:4px solid var(--orange);">';
  html+='<div style="font-weight:bold;font-size:16px;margin-bottom:8px;">📊 MESA '+rel.mesa.nome+' (Conjunta)</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">';
  html+='<div>Total: <b>'+rel.mesa.total+' peças</b></div>';
  html+='<div>Meta: <b>'+rel.mesa.meta+' ('+rel.mesa.pct+'%)</b></div>';
  html+='</div>';
  html+='</div>';

  div.innerHTML=html;
  show('v-relatorio');
}

async function exportarRelatorioCSV(){
  const rel=await gerarRelatorioTurno();
  if(!rel)return;

  let csv='Usuario;Matricula;Funcao;Boas;Defeitos;Retrabalhos;Paradas;Tempo Produtivo;Ritmo (pecas/hora);Tempo por Peca (min);Intervalos;Tempo Intervalos (min)\n';

  for(const u of rel.usuarios){
    csv+=u.nome+';'+u.matricula+';'+u.role+';'+u.boas+';'+u.defeitos+';'+u.retrabalhos+';'+u.paradas+';'+u.tempoProdutivoStr+';'+u.ritmo+';'+u.tempoPorPeca+';'+u.intervalos+';'+u.tempoIntervalosMin+'\n';
  }

  csv+='\nMESA;'+rel.mesa.nome+';Total;'+rel.mesa.total+';Meta;'+rel.mesa.meta+';'+rel.mesa.pct+'%\n';

  const blob=new Blob(['\ufeff'+csv],{type:'text/csv'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='relatorio-turno-'+rel.data+'.csv';
  a.click();

  await registrarLog('exportacao', sess.user.nome+' exportou relatório do turno', {turnoId:rel.turno.id});
  toast('Relatório exportado!');
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções de relatório');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. ATUALIZAR BOTÃO FIM DE TURNO PRA MOSTRAR RELATÓRIO
// ==========================================

const oldFimTurno = `  if(encerrado){
    toast('Turno encerrado! Gerando relatório...');
    await registrarLog('fim_turno', 'Turno '+turno.tipo+' encerrado por '+sess.user.nome, {turnoId:turno.id});
    // Aqui vai gerar o relatório (próximo patch)
    logout();
  } else {`;

const newFimTurno = `  if(encerrado){
    toast('Turno encerrado! Gerando relatório...');
    await registrarLog('fim_turno', 'Turno '+turno.tipo+' encerrado por '+sess.user.nome, {turnoId:turno.id});
    await mostrarRelatorio();
  } else {`;

if(s.includes(oldFimTurno)){
  s = s.replace(oldFimTurno, newFimTurno);
  console.log('PATCH 3 OK: fim de turno mostra relatório');
} else {
  console.log('PATCH 3: fim de turno não encontrado');
}

// ==========================================
// 4. ADICIONAR BOTÃO RELATÓRIO NA TELA DE PRODUÇÃO
// ==========================================

const oldBtnFimTurno = `<button class="btn-big btn-gray" style="margin-top:12px;" onclick="fimDeTurno()">
    <span class="ic" data-ic="check"></span>FIM DE TURNO
  </button>`;

const newBtnFimTurno = `<button class="btn-big btn-gray" style="margin-top:12px;" onclick="mostrarRelatorio()">
    <span class="ic" data-ic="history"></span>VER RELATÓRIO
  </button>
  <button class="btn-big btn-gray" style="margin-top:8px;" onclick="fimDeTurno()">
    <span class="ic" data-ic="check"></span>FIM DE TURNO
  </button>`;

if(s.includes(oldBtnFimTurno)){
  s = s.replace(oldBtnFimTurno, newBtnFimTurno);
  console.log('PATCH 4 OK: botão relatório');
} else {
  console.log('PATCH 4: botão fim turno não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH TURNO 5 COMPLETO!');
