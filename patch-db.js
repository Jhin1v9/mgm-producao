
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// 1. Incrementar versão do banco pra 3
const oldVersion = "indexedDB.open('tasukete',2)";
const newVersion = "indexedDB.open('tasukete',3)";
if(s.includes(oldVersion)){
  s = s.replace(oldVersion, newVersion);
  console.log('DB versão atualizada para 3');
} else {
  console.log('Versão do DB não encontrada (pode já ser 3)');
}

// 2. Adicionar store solicitacoes
const oldStore = "if(!d.objectStoreNames.contains('usuarios')) d.createObjectStore('usuarios',{keyPath:'id'});";
const newStore = `if(!d.objectStoreNames.contains('usuarios')) d.createObjectStore('usuarios',{keyPath:'id'});
    if(!d.objectStoreNames.contains('solicitacoes')) d.createObjectStore('solicitacoes',{keyPath:'id'});`;

if(s.includes(oldStore) && !s.includes("createObjectStore('solicitacoes'")){
  s = s.replace(oldStore, newStore);
  console.log('Store solicitacoes adicionada');
} else {
  console.log('Store solicitacoes já existe ou padrão não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH DB COMPLETO!');
