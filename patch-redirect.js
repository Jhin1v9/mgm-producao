
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Após login bem-sucedido, redirecionar Owner/Supervisor pro workspace
const oldLoginSuccess = `    console.log('[LOGIN] Renderizando setup...');
    await renderSetup();
    console.log('[LOGIN] Mostrando v-setup...');
    show('v-setup');`;

const newLoginSuccess = `    console.log('[LOGIN] Renderizando setup...');

    // Se for Owner ou Supervisor, redirecionar pro Workspace
    if(user.role==='owner'||user.role==='supervisor'){
      console.log('[LOGIN] Redirecionando pro Workspace...');
      localStorage.setItem('tasukete_sess', JSON.stringify({
        userId:user.id, 
        userNome:user.nome,
        role:user.role,
        ts:Date.now(), 
        expires:Date.now()+12*60*60*1000
      }));
      window.location.href='workspace.html';
      return;
    }

    await renderSetup();
    console.log('[LOGIN] Mostrando v-setup...');
    show('v-setup');`;

if(s.includes(oldLoginSuccess)){
  s = s.replace(oldLoginSuccess, newLoginSuccess);
  console.log('PATCH OK: redirect pro workspace');
} else {
  console.log('PATCH: login success não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH REDIRECT COMPLETO!');
