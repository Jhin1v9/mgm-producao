
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 2: Funções esquecerUsuario e lembrarUsuario
const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `function esquecerUsuario(id){
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  const novos=lembrados.filter(x=>x!==id);
  localStorage.setItem('tasukete_lembrados',JSON.stringify(novos));
  toast('Usuário removido da lista');
  renderUserList();
}

function lembrarUsuario(id){
  const lembrados=JSON.parse(localStorage.getItem('tasukete_lembrados')||'[]');
  if(!lembrados.includes(id)){
    lembrados.push(id);
    localStorage.setItem('tasukete_lembrados',JSON.stringify(lembrados));
  }
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: funções esquecer/lembrar');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// PATCH 3: Lembrar usuário no login
const oldLoginSuccess = `    // Salvar sessão no localStorage pra não perder
    localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));`;

const newLoginSuccess = `    // Salvar sessão no localStorage pra não perder
    localStorage.setItem('tasukete_sess', JSON.stringify({userId:user.id, ts:Date.now()}));

    // Lembrar usuário (aparecer na lista da tela de login)
    lembrarUsuario(user.id);`;

if(s.includes(oldLoginSuccess)){
  s = s.replace(oldLoginSuccess, newLoginSuccess);
  console.log('PATCH 3 OK: lembrar no login');
} else {
  console.log('PATCH 3: login success não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCHES 2-3 APLICADOS!');
