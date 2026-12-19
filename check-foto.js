
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Wizard 3 steps', ok: s.includes('wizardStep1') && s.includes('wizardStep2') && s.includes('wizardStep3') },
  { nome: '2. Foto obrigatória (validação)', ok: s.includes('Tire uma foto de perfil primeiro') },
  { nome: '3. Preview da foto', ok: s.includes('fotoPreview') && s.includes('fotoPreviewContainer') },
  { nome: '4. Crop quadrado 200x200', ok: s.includes('const size=200') },
  { nome: '5. Foto na solicitação', ok: s.includes('foto,status:') || s.includes('foto,status') },
  { nome: '6. Foto no aprovar', ok: s.includes('foto:sol.foto') },
  { nome: '7. Foto na lista de usuários', ok: s.includes('u.foto') && s.includes('login-avatar') },
  { nome: '8. Foto no card do parceiro', ok: s.includes('parceiroFoto') },
  { nome: '9. Indicador de progresso', ok: s.includes('step1') && s.includes('step2') && s.includes('step3') },
  { nome: '10. Botão PRÓXIMO desabilitado sem foto', ok: s.includes('btnStep1') && s.includes('disabled') },
];

console.log('=== VERIFICAÇÃO FOTO DE PERFIL ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
