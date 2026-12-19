
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(f, 'utf8');

const old = `      const mat = String(matricula).replace(/^0+/, '').trim()

      // Tentar login via Supabase primeiro
      if (useSupabase) {
        try {
          const user = await signInWithMatricula(mat)`;

const novo = `      const mat = String(matricula).replace(/^0+/, '').trim()
      const matRaw = String(matricula).trim()

      // Tentar login via Supabase primeiro (com matricula CRUA - signIn tenta 0801 e 801)
      if (useSupabase) {
        try {
          const user = await signInWithMatricula(matRaw)`;

if (s.includes(old)) {
  s = s.replace(old, novo);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: matricula crua pro Supabase');
} else {
  console.log('NAO ACHOU - verificando versao atual...');
  const i = s.indexOf('signInWithMatricula');
  console.log(s.slice(i-400, i+100));
}
