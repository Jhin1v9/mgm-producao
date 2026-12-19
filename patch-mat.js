
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/lib/supabase.js';
let s = fs.readFileSync(file, 'utf8');

const old = `export const signInWithMatricula = async (matricula) => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('matricula', matricula)
    .eq('ativo', true)
    .single()

  if (error) throw error
  return data
}`;

const novo = `export const signInWithMatricula = async (matricula) => {
  // tenta as duas variantes: com e sem zero a esquerda (0801 e 801)
  const variants = [...new Set([String(matricula), String(matricula).replace(/^0+/, '')])]
  for (const v of variants) {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('matricula', v)
      .eq('ativo', true)
      .single()
    if (!error && data) return data
  }
  throw new Error('Matrícula não encontrada')
}`;

if (s.includes(old)) {
  s = s.replace(old, novo);
  fs.writeFileSync(file, s);
  console.log('PATCH OK: signInWithMatricula busca 0801 e 801');
} else {
  console.log('PADRAO NAO ACHOU');
}
