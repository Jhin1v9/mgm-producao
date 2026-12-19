
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Patch: BOA vai direto pro confirmarRegistro sem tela intermediária
const oldRegistrar = `function registrar(tipo){
  editReg={id:uuid(),tipo,pecaId:sess.peca.id,pecaNome:sess.peca.nome,
    robo:sess.robo,mesa:sess.mesa,turno:turnoAtual(),ts:Date.now(),dia:hoje(),
    userId:sess.user.id,userNome:sess.user.nome,
    foto:null,ponto:'',comentario:'',sync:'pendente'};`;

const newRegistrar = `function registrar(tipo){
  editReg={id:uuid(),tipo,pecaId:sess.peca.id,pecaNome:sess.peca.nome,
    robo:sess.robo,mesa:sess.mesa,turno:turnoAtual(),ts:Date.now(),dia:hoje(),
    userId:sess.user.id,userNome:sess.user.nome,
    foto:null,ponto:'',comentario:'',sync:'pendente'};

  // BOA = 1 toque: pula tela, salva direto
  if(tipo==='boa'){
    dbPut('registros',editReg).then(()=>{
      vib(60);toast('+1 BOA');
      editReg=null;refreshContador();
    });
    return;
  }`;

if(s.includes(oldRegistrar)){
  s = s.replace(oldRegistrar, newRegistrar);
  fs.writeFileSync(file, s);
  console.log('PATCH OK: BOA = 1 toque');
} else {
  console.log('PATCH FALHOU: padrão não encontrado');
}
