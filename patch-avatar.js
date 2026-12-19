
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Substituir avatar no template da lista
const oldAvatar = '      <div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>';

const newAvatar = '      ${u.foto ? `<img src="${u.foto}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex:0 0 auto;">` : `<div class="login-avatar">${u.nome.charAt(0).toUpperCase()}</div>`}';

if(s.includes(oldAvatar)){
  s = s.replace(oldAvatar, newAvatar);
  console.log('PATCH OK: foto na lista de usuários');
} else {
  console.log('PATCH: avatar não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH AVATAR COMPLETO!');
