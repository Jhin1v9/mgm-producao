
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

console.log('=== VERIFICAÇÃO WIZARD ===');
const checks = [
  { nome: '1. Wizard 3 steps', ok: s.includes('wizardStep1') && s.includes('wizardStep2') && s.includes('wizardStep3') },
  { nome: '2. Foto obrigatória', ok: s.includes('Tire uma foto de perfil primeiro') },
  { nome: '3. Preview da foto', ok: s.includes('fotoPreview') && s.includes('fotoPreviewContainer') },
  { nome: '4. Crop 200x200', ok: s.includes('const size=200') },
  { nome: '5. Foto na solicitação', ok: s.includes('foto:wizardFoto') },
  { nome: '6. Foto no aprovar', ok: s.includes('foto:sol.foto') },
  { nome: '7. Foto na lista', ok: s.includes('u.foto') && s.includes('login-avatar') },
  { nome: '8. Foto no parceiro', ok: s.includes('parceiroFoto') },
  { nome: '9. Indicador de progresso', ok: s.includes('step1') && s.includes('step2') && s.includes('step3') },
  { nome: '10. Botão desabilitado sem foto', ok: s.includes('btnStep1') && s.includes('disabled') },
];

let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===\n');

// ========== REVISÃO DE BRECHAS ==========
console.log('=== REVISÃO DE BRECHAS ===\n');

const brechas = [];

// 1. Foto muito grande
if(s.includes("canvas.toDataURL('image/jpeg',0.8)")){
  brechas.push({nome:'Foto 0.8 qualidade pode ser grande (~100KB)', solucao:'Reduzir pra 0.7 ou limitar tamanho'});
}

// 2. Sem validação de tipo de arquivo
if(!s.includes('accept="image/*"')){
  brechas.push({nome:'Sem validação de tipo de arquivo', solucao:'Adicionar accept="image/*" no input'});
}

// 3. wizardFoto global pode vazar
if(s.includes('let wizardFoto=null')){
  brechas.push({nome:'wizardFoto global pode vazar entre cadastros', solucao:'Resetar wizardFoto ao abrir tela'});
}

// 4. Sem limite de tentativas de login
if(!s.includes('tentativasLogin')){
  brechas.push({nome:'Sem limite de tentativas de login', solucao:'Bloquear após 5 tentativas falhas'});
}

// 5. Sem timeout na sessão
if(!s.includes('sessionTimeout')){
  brechas.push({nome:'Sessão não expira automaticamente', solucao:'Adicionar timeout de 12h'});
}

// 6. IndexedDB sem criptografia
if(!s.includes('crypto.subtle')){
  brechas.push({nome:'Dados sensíveis sem criptografia no IndexedDB', solucao:'Usar Web Crypto API pra criptografar fotos'});
}

// 7. Sem validação de matrícula duplicada no wizard
if(!s.includes('matricula já usada') && !s.includes('Matrícula já usada')){
  brechas.push({nome:'Validação de matrícula duplicada pode falhar', solucao:'Verificar antes de ir pro step 3'});
}

console.log('Brechas encontradas: ' + brechas.length);
for(const b of brechas){
  console.log('  ⚠️  ' + b.nome);
  console.log('     💡 ' + b.solucao);
}
