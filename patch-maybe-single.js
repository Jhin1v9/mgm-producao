
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/dispositivos.js';
let s = fs.readFileSync(f, 'utf8');

// Trocar .single() por .maybeSingle() na query de verificarAutorizacao
const oldQuery = `.eq('device_id', info.deviceId)
            .eq('user_id', usuarioId)
            .eq('ativo', true)
            .single()`;

const newQuery = `.eq('device_id', info.deviceId)
            .eq('user_id', usuarioId)
            .eq('ativo', true)
            .maybeSingle()`;

if (s.includes(oldQuery)) {
  s = s.replace(oldQuery, newQuery);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: .single() -> .maybeSingle() no dispositivos.js');
} else {
  console.log('Padrao nao encontrado');
}

// Tambem verificar se tem outro .single() no arquivo
const singles = (s.match(/\.single\(\)/g) || []).length;
console.log('Total .single() restantes:', singles);
