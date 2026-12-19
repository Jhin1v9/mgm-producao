
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(file, 'utf8');

// 1) Trocar matricula do Elias: 2840 -> 7741 (ambas ocorrencias)
const antes = (s.match(/2840/g) || []).length;
s = s.split("'2840'").join("'7741'");
s = s.split('matricula === \'2840\'').join('matricula === \'7741\'');
console.log('ocorrencias 2840 antes:', antes);

// 2) Adicionar migracao no inicio do criarUsuarioPadrao (apos pegar usuarios)
const oldInit = `async criarUsuarioPadrao() {
      const usuarios = await this.getUsuarios()`;
const newInit = `async criarUsuarioPadrao() {
      let usuarios = await this.getUsuarios()

      // Migracao: Elias 2840 -> 7741 (se existir usuario antigo)
      const eliasAntigo = usuarios.find(u => u.matricula === '2840' || u.matricula === 2840)
      if (eliasAntigo) {
        eliasAntigo.matricula = '7741'
        await this.salvarUsuario(eliasAntigo)
        usuarios = await this.getUsuarios()
        console.log('Elias migrado: 2840 -> 7741')
      }`;

if (s.includes(oldInit)) {
  s = s.replace(oldInit, newInit);
  console.log('PATCH migracao OK');
} else {
  console.log('PATCH migracao: padrao nao achou');
}

fs.writeFileSync(file, s);
console.log('OK - Elias agora 7741');
