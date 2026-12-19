
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// 1) Ref dispositivoPermitido
s = s.replace(
  "const dispositivoBloqueado = ref(false)",
  "const dispositivoBloqueado = ref(false)\nconst dispositivoPermitido = ref(null)"
);
console.log('ref OK');

// 2) Capturar dispositivo permitido no bloqueio
s = s.replace(
  `    if (!resultado.autorizado) {
      // PRIMEIRO ACESSO ou DISPOSITIVO NOVO: pede confirmacao pro Owner
      await dispositivos.solicitarAutorizacao(user.id, user.nome, info)`,
  `    if (!resultado.autorizado) {
      // PRIMEIRO ACESSO ou DISPOSITIVO NOVO: pede confirmacao pro Owner
      dispositivoPermitido.value = resultado.dispositivoAtual || null
      await dispositivos.solicitarAutorizacao(user.id, user.nome, info)`
);
console.log('captura OK');

// 3) Helper formatarData
s = s.replace(
  "// Erro claro com linguagem natural",
  `const formatarData = (ts) => {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})
}

// Erro claro com linguagem natural`
);
console.log('formatarData OK');

fs.writeFileSync(file, s);
console.log('FASE 1 OK');
