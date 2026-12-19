
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Bandeira oficial da Catalunha (Senyera) do Wikimedia Commons
// Proporção oficial: 810x540 (3:2)
// 9 faixas horizontais alternadas amarelo (4) e vermelho (4 faixas vermelhas = 5 amarelas)

const oldBandeira = `<svg width="28" height="20" viewBox="0 0 28 20"><rect width="28" height="20" fill="#FCDD09"/><rect y="8" width="28" height="4" fill="#DA121A"/></svg>`;

const newBandeira = `<svg width="28" height="20" viewBox="0 0 810 540" preserveAspectRatio="xMidYMid meet">
        <rect width="810" height="540" fill="#FCDD09"/>
        <rect y="0" width="810" height="60" fill="#DA121A"/>
        <rect y="120" width="810" height="60" fill="#DA121A"/>
        <rect y="240" width="810" height="60" fill="#DA121A"/>
        <rect y="360" width="810" height="60" fill="#DA121A"/>
        <rect y="480" width="810" height="60" fill="#DA121A"/>
      </svg>`;

if(s.includes(oldBandeira)){
  s = s.replace(oldBandeira, newBandeira);
  console.log('PATCH OK: bandeira da Catalunha oficial');
} else {
  console.log('PATCH: bandeira não encontrada');
}

fs.writeFileSync(file, s);
console.log('PATCH BANDEIRA COMPLETO!');
