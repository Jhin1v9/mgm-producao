
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';
let s = fs.readFileSync(file, 'utf8');

console.log('Tamanho original:', s.length);

// Encontrar e substituir o modal.innerHTML problemático
const startMarker = 'modal.innerHTML = `';
const startIdx = s.indexOf(startMarker);

if (startIdx !== -1) {
  // Encontrar o fechamento
  let endIdx = -1;
  for (let i = startIdx + startMarker.length; i < s.length; i++) {
    if (s[i] === '`' && (s[i+1] === ';' || s[i+1] === '\n')) {
      endIdx = i;
      break;
    }
  }

  if (endIdx !== -1) {
    console.log('Encontrado: start=' + startIdx + ', end=' + endIdx);

    // Criar versão sem template literal (usar string concatenada)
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

    s = s.slice(0, startIdx) + novoCodigo + s.slice(endIdx + 1);
    console.log('Substituído com sucesso');
  }
}

fs.writeFileSync(file, s);
console.log('Tamanho final:', s.length);
console.log('PATCH FIX MODAL COMPLETO!');
