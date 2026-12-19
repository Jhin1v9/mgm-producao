
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

console.log('Tamanho original:', s.length);

// O problema: template literal com caracteres especiais (✓, acentos)
// na função mostrarConfirmacaoSolicitacao
// Vamos substituir o template literal problemático por string concatenada

// Encontrar o início do modal.innerHTML
const startMarker = "modal.innerHTML = `";
const startIdx = s.indexOf(startMarker);

if (startIdx === -1) {
  console.log('ERRO: modal.innerHTML não encontrado');
  process.exit(1);
}

// Encontrar o fechamento do template literal (crase seguida de ;)
let endIdx = -1;
let craseCount = 0;
for (let i = startIdx + startMarker.length; i < s.length; i++) {
  if (s[i] === '`') {
    craseCount++;
    if (craseCount === 1) {
      // Verificar se é o fechamento (seguido de ; ou \n)
      const next = s.slice(i+1, i+3);
      if (next.includes(';') || next.includes('\n')) {
        endIdx = i;
        break;
      }
    }
  }
}

if (endIdx === -1) {
  console.log('ERRO: Fechamento do template literal não encontrado');
  process.exit(1);
}

console.log('Template literal encontrado:');
console.log('Início:', startIdx);
console.log('Fim:', endIdx);
console.log('Trecho:', JSON.stringify(s.slice(startIdx, startIdx + 200)));

// Criar a versão corrigida com string concatenada
const novoCodigo = `modal.innerHTML = 
  '<div style="background:#fff;border-radius:16px;padding:24px;max-width:400px;width:100%;text-align:center;">' +
    '<div style="width:80px;height:80px;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">' +
      '<span style="font-size:40px;">&#10003;</span>' +
    '</div>' +
    '<h2 style="margin-bottom:8px;color:#16a34a;">' + t('Solicitação enviada!') + '</h2>' +
    '<p style="color:#6b7280;margin-bottom:8px;">' + t('Aguarde aprovação do administrador.') + '</p>' +
    '<p style="color:#9ca3af;font-size:13px;margin-bottom:20px;">' + t('Verificaremos em breve e retornaremos uma resposta.') + '</p>' +
    '<div style="background:#f3f4f6;border-radius:8px;padding:12px;margin-bottom:16px;">' +
      '<div style="font-weight:bold;">' + nome + '</div>' +
      '<div style="color:#6b7280;font-size:13px;">' + t('Matrícula') + ': ' + matricula + '</div>' +
    '</div>' +
    '<button onclick="fecharConfirmacao()" style="width:100%;padding:14px;background:var(--orange);color:#fff;border:none;border-radius:8px;font-weight:bold;font-size:16px;cursor:pointer;">' +
      t('OK, ENTENDI') +
    '</button>' +
  '</div>';`;

// Substituir
s = s.slice(0, startIdx) + novoCodigo + s.slice(endIdx + 1);

console.log('Tamanho após correção:', s.length);
console.log('Diferença:', s.length - fs.statSync(file).size);

fs.writeFileSync(file, s);
console.log('ARQUIVO CORRIGIDO COM SUCESSO!');
