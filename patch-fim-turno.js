
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Adicionar botão FIM DE TURNO na tela de produção
const oldContadorEnd = `  <div class="card" style="margin-top:12px">
    <div style="display:flex;justify-content:space-around;text-align:center;font-size:13px">
      <div>Boas<br><b id="nBoa">0</b></div>
      <div>Defeitos<br><b id="nDef" style="color:var(--red)">0</b></div>
      <div>Retrabalho<br><b id="nRet" style="color:var(--yellow)">0</b></div>
      <div>Paradas<br><b id="nPar">0</b></div>
    </div>
  </div>
</div>`;

const newContadorEnd = `  <div class="card" style="margin-top:12px">
    <div style="display:flex;justify-content:space-around;text-align:center;font-size:13px">
      <div>Boas<br><b id="nBoa">0</b></div>
      <div>Defeitos<br><b id="nDef" style="color:var(--red)">0</b></div>
      <div>Retrabalho<br><b id="nRet" style="color:var(--yellow)">0</b></div>
      <div>Paradas<br><b id="nPar">0</b></div>
    </div>
  </div>
  <button class="btn-big btn-gray" style="margin-top:12px;" onclick="fimDeTurno()">
    <span class="ic" data-ic="check"></span>FIM DE TURNO
  </button>
</div>`;

if(s.includes(oldContadorEnd)){
  s = s.replace(oldContadorEnd, newContadorEnd);
  console.log('PATCH OK: botão FIM DE TURNO');
} else {
  console.log('PATCH: contador end não encontrado');
}

// Adicionar função fimDeTurno
const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `async function fimDeTurno(){
  if(!sess)return;

  const turno=await getTurnoAberto();
  if(!turno){
    toast('Nenhum turno aberto');
    return;
  }

  const encerrado=await solicitarFimTurno(turno.id,sess.user.id);

  if(encerrado){
    toast('Turno encerrado! Gerando relatório...');
    await registrarLog('fim_turno', 'Turno '+turno.tipo+' encerrado por '+sess.user.nome, {turnoId:turno.id});
    // Aqui vai gerar o relatório (próximo patch)
    logout();
  } else {
    toast('Aguardando parceiro confirmar fim de turno...');
    await registrarLog('fim_turno_solicitado', sess.user.nome+' solicitou fim de turno', {turnoId:turno.id});
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH OK: função fimDeTurno');
}

fs.writeFileSync(file, s);
console.log('PATCH FIM DE TURNO COMPLETO!');
