
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/index.html';

// Ler como buffer pra ver o encoding real
const buffer = fs.readFileSync(file);

// Verificar BOM (Byte Order Mark)
const hasUTF8BOM = buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF;
console.log('Tem BOM UTF-8?', hasUTF8BOM);

// Tentar ler como UTF-8
let s;
try {
  s = buffer.toString('utf8');
  console.log('Leitura UTF-8: OK');
} catch(e) {
  console.log('Erro UTF-8:', e.message);
  s = buffer.toString('latin1');
  console.log('Leitura Latin-1: OK');
}

// Verificar se tem caracteres corrompidos
const temAcentos = s.includes('Solicitação') || s.includes('aprovação');
console.log('Tem acentos OK?', temAcentos);

// Verificar se tem ✓
const temCheck = s.includes('\u2713');
console.log('Tem ✓?', temCheck);

// Se não tem BOM, adicionar
if (!hasUTF8BOM) {
  const utf8Buffer = Buffer.concat([
    Buffer.from([0xEF, 0xBB, 0xBF]), // BOM UTF-8
    Buffer.from(s, 'utf8')
  ]);
  fs.writeFileSync(file, utf8Buffer);
  console.log('BOM UTF-8 adicionado');
} else {
  console.log('Já tem BOM UTF-8');
}

console.log('Encoding corrigido!');
