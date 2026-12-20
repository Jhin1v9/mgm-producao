
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/turnos.js';
let s = fs.readFileSync(f, 'utf8');

// Encontrar onde abre o IndexedDB e adicionar onupgradeneeded
const openPattern = /const request = indexedDB\.open\('tasukete', 9\)/;
if (openPattern.test(s)) {
  // Substituir para adicionar onupgradeneeded antes do onsuccess
  const oldOpen = `const request = indexedDB.open('tasukete', 9)`;
  const newOpen = `const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('turnos')) {
            db.createObjectStore('turnos', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('turno_usuarios')) {
            db.createObjectStore('turno_usuarios', { keyPath: 'id' });
          }
        }`;

  if (s.includes(oldOpen) && !s.includes('onupgradeneeded')) {
    s = s.replace(oldOpen, newOpen);
    fs.writeFileSync(f, s);
    console.log('PATCH OK: onupgradeneeded adicionado no turnos.js');
  } else {
    console.log('Ja tem onupgradeneeded ou padrao diferente');
  }
} else {
  console.log('Padrao open nao encontrado');
}
