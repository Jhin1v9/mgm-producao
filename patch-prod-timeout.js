
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/producao.js';
let s = fs.readFileSync(f, 'utf8');

// Adicionar timeout no carregarRegistrosHoje pra nunca travar
const oldCarregar = `async carregarRegistrosHoje() {
      const hoje = new Date().toISOString().slice(0, 10)

      return new Promise((resolve, reject) => {`;

const newCarregar = `async carregarRegistrosHoje() {
      const hoje = new Date().toISOString().slice(0, 10)

      // Timeout de segurança: nunca travar mais de 3s
      return Promise.race([
        new Promise((resolve, reject) => {`;

if (s.includes(oldCarregar)) {
  s = s.replace(oldCarregar, newCarregar);

  // Fechar o Promise.race no final da função
  const oldEnd = `          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    },`;

  const newEnd = `          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout IndexedDB')), 3000))
      ]).catch(e => {
        console.log('[PROD] IndexedDB falhou/timeout:', e.message)
        return { registros: [], producaoHoje: 0 }
      })
    },`;

  if (s.includes(oldEnd)) {
    s = s.replace(oldEnd, newEnd);
    console.log('PATCH OK: carregarRegistrosHoje com timeout');
  } else {
    console.log('FIM NAO ACHOU');
  }
} else {
  console.log('INICIO NAO ACHOU');
}

fs.writeFileSync(f, s);
