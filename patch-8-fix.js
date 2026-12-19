
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 8 corrigido: lista de usuários (sem template literal)
const oldUserList = '<div class="login-user ${selUser&&selUser.id===u.id?\'sel\':\'\'}" onclick="selUserLogin(\'${u.id}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role}</div>' + '\n' +
'      </div>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>' + '\n' +
'    </div>';

const newUserList = '<div class="login-user" onclick="loginComMatricula(\'${u.matricula}\')">' + '\n' +
'      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>' + '\n' +
'      <div class="login-info">' + '\n' +
'        <div class="login-name">${u.nome}</div>' + '\n' +
'        <div class="login-role">${u.role} · Matrícula: ${u.matricula}</div>' + '\n' +
'      </div>' + '\n' +
'      <span class="ic" data-ic="back" data-s="18" style="transform:rotate(180deg)"></span>' + '\n' +
'    </div>';

if(s.includes(oldUserList)){
  s = s.replace(oldUserList, newUserList);
  console.log('PATCH 8 OK: lista usuários');
} else {
  console.log('PATCH 8: lista não encontrada');
}

fs.writeFileSync(file, s);
console.log('PATCH 8 CORRIGIDO!');
