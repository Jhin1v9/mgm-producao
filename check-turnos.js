
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/turnos.js';
let s = fs.readFileSync(f, 'utf8');

// Verificar se openDB cria as stores turnos e turno_usuarios
const openDBMatch = s.match(/indexedDB\.open\('tasukete',\s*(\d+)\)/);
console.log('Versao DB:', openDBMatch ? openDBMatch[1] : 'nao achou');

// Procurar onupgradeneeded
const upgradeIdx = s.indexOf('onupgradeneeded');
if (upgradeIdx > -1) {
  console.log('onupgradeneeded encontrado em:', upgradeIdx);
  console.log(s.slice(upgradeIdx, upgradeIdx + 500));
} else {
  console.log('NAO TEM onupgradeneeded - precisa adicionar');
}
