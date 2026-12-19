
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 5 corrigido: showAdmin com solicitações (sem template literal problemático)
const oldShowAdmin = 'async function showAdmin(){';
const newShowAdmin = `async function renderAdminSolicitacoes(){
  const solicitacoes=(await dbAll('solicitacoes')).filter(x=>x.status==='pendente');
  const card=document.getElementById('cardSolicitacoes');
  const div=document.getElementById('adminSolicitacoes');

  if(solicitacoes.length===0){
    card.style.display='none';
    return;
  }

  card.style.display='block';
  div.innerHTML=solicitacoes.map(sol=>
    '<div class="hist-row" style="border-left:3px solid var(--orange);">' +
      '<div style="flex:1;">' +
        '<b>'+sol.nome+'</b>' +
        '<div class="sub">'+sol.role+' · Matrícula: '+sol.matricula+'</div>' +
        '<div class="sub">'+new Date(sol.createdAt).toLocaleString('pt-BR')+'</div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<button class="btn-mini" style="background:var(--green);color:#fff;" onclick="aprovarSolicitacao(\\''+sol.id+'\\')">' +
          '<span class="ic" data-ic="check" data-s="14"></span>Aprovar' +
        '</button>' +
        '<button class="btn-mini" style="background:var(--red);color:#fff;" onclick="rejeitarSolicitacao(\\''+sol.id+'\\')">' +
          '<span class="ic" data-ic="x" data-s="14"></span>Rejeitar' +
        '</button>' +
      '</div>' +
    '</div>'
  ).join('');
  renderIcons(div);
}

async function showAdmin(){`;

if(s.includes(oldShowAdmin)){
  s = s.replace(oldShowAdmin, newShowAdmin);
  console.log('PATCH 5 OK: showAdmin com solicitações');
} else {
  console.log('PATCH 5: showAdmin não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH 5 CORRIGIDO!');
