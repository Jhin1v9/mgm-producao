
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(file, 'utf8');

// Substituir o fechamento do getUsuarios + início do registrarLog
const oldPattern = `        request.onerror = () => reject(request.error)
      })
    }

    async registrarLog`;

const newPattern = `        request.onerror = () => reject(request.error)
      })
    },

    async registrarLog`;

if(s.includes(oldPattern)){
  s = s.replace(oldPattern, newPattern);
  console.log('PATCH OK: vírgula adicionada');
} else {
  console.log('PATCH: padrão não encontrado');
  // Mostrar o que tem
  const idx = s.indexOf('async registrarLog');
  console.log('Contexto:', JSON.stringify(s.slice(idx-100, idx+50)));
}

fs.writeFileSync(file, s);
console.log('PATCH FIX SINTAXE COMPLETO!');
