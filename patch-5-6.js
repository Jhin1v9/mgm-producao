
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 5: Foto na lista de usuários (string simples, sem template literal)
const oldAvatar = `'<div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>'`;

const newAvatar = `(u.foto ? '<img src="'+u.foto+'" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex:0 0 auto;">' : '<div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>')`;

if(s.includes(oldAvatar)){
  s = s.replace(oldAvatar, newAvatar);
  console.log('PATCH 5 OK: foto na lista');
} else {
  console.log('PATCH 5: avatar não encontrado');
}

// PATCH 6: Foto no card do parceiro
const oldCardParceiro = `      <div>
        <div style="font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;">Parceiro de turno</div>
        <div style="font-weight:bold;font-size:16px;" id="parceiroNome">—</div>
        <div class="sub" id="parceiroInfo" style="margin:2px 0 0;">—</div>
      </div>`;

const newCardParceiro = `      <div style="display:flex;align-items:center;gap:10px;">
        <img id="parceiroFoto" style="width:44px;height:44px;border-radius:50%;object-fit:cover;display:none;">
        <div>
          <div style="font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;">Parceiro de turno</div>
          <div style="font-weight:bold;font-size:16px;" id="parceiroNome">—</div>
          <div class="sub" id="parceiroInfo" style="margin:2px 0 0;">—</div>
        </div>
      </div>`;

if(s.includes(oldCardParceiro)){
  s = s.replace(oldCardParceiro, newCardParceiro);
  console.log('PATCH 6 OK: foto no card do parceiro');
} else {
  console.log('PATCH 6: card parceiro não encontrado');
}

// PATCH 6b: Atualizar foto do parceiro
const oldAtualizar = `    document.getElementById('parceiroNome').textContent=p.nome;
    document.getElementById('parceiroInfo').textContent=p.role+' · Matrícula: '+p.matricula;`;

const newAtualizar = `    document.getElementById('parceiroNome').textContent=p.nome;
    document.getElementById('parceiroInfo').textContent=p.role+' · Matrícula: '+p.matricula;
    const fotoEl=document.getElementById('parceiroFoto');
    if(p.foto){fotoEl.src=p.foto;fotoEl.style.display='block';}else{fotoEl.style.display='none';}`;

if(s.includes(oldAtualizar)){
  s = s.replace(oldAtualizar, newAtualizar);
  console.log('PATCH 6b OK: foto do parceiro');
}

fs.writeFileSync(file, s);
console.log('PATCHES 5-6 COMPLETOS!');
