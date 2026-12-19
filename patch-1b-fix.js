
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 1b corrigido: botão X no card (usando string pura)
const oldUserCard = '<div class="login-user" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>' + '\n' +
'    </div>';

const newUserCard = '<div class="login-user" style="position:relative;" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <button onclick="event.stopPropagation();esquecerUsuario(\'${u.id}\')" style="position:absolute;top:8px;right:8px;background:#fee2e2;border:none;color:#dc2626;width:28px;height:28px;border-radius:50%;font-weight:bold;cursor:pointer;font-size:14px;line-height:1;">×</button>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg);margin-right:24px;"></span>' + '\n' +
'    </div>';

if(s.includes(oldUserCard)){
  s = s.replace(oldUserCard, newUserCard);
  console.log('PATCH 1b OK: botão X no card');
} else {
  console.log('PATCH 1b: card não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH 1b CORRIGIDO!');
