
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Log no logout
const oldLogout = `function logout(){sess=null;selUser=null;show('v-login');renderUserList()}`;
const newLogout = `function logout(){
  if(sess){
    registrarLog('logout', sess.user.nome+' saiu do sistema', {userId:sess.user.id});
  }
  sess=null;selUser=null;show('v-login');renderUserList();
}`;

if(s.includes(oldLogout)){
  s = s.replace(oldLogout, newLogout);
  console.log('Log de logout adicionado');
}

// Log no confirmarRegistro (peça registrada)
const oldConfirmar = `  await dbPut('registros',editReg);
  vib(60);toast('+1 '+editReg.tipo);`;

const newConfirmar = `  await dbPut('registros',editReg);
  await registrarLog('producao', editReg.tipo.toUpperCase()+' em '+editReg.pecaNome+' ('+editReg.robo+'/'+editReg.mesa+')', {tipo:editReg.tipo, peca:editReg.pecaNome});
  vib(60);toast('+1 '+editReg.tipo);`;

if(s.includes(oldConfirmar)){
  s = s.replace(oldConfirmar, newConfirmar);
  console.log('Log de produção adicionado');
}

// Log no salvarPeca
const oldSalvarPeca = `  await dbPut('pecas',{id:uuid(),nome,foto,meta,pontos,createdAt:Date.now(),createdBy:sess.user.nome});`;

const newSalvarPeca = `  await dbPut('pecas',{id:uuid(),nome,foto,meta,pontos,createdAt:Date.now(),createdBy:sess.user.nome});
  await registrarLog('cadastro_peca', 'Cadastrou peça: '+nome+' (meta: '+meta+')', {peca:nome, meta});`;

if(s.includes(oldSalvarPeca)){
  s = s.replace(oldSalvarPeca, newSalvarPeca);
  console.log('Log de cadastro de peça adicionado');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGS AÇÕES COMPLETO!');
