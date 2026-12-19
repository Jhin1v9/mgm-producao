
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Adicionar botão "Ver Mapa" na tela de produção
const oldBtnRelatorio = `<button class="btn-big btn-gray" style="margin-top:12px;" onclick="mostrarRelatorio()">
    <span class="ic" data-ic="history"></span>VER RELATÓRIO
  </button>`;

const newBtnRelatorio = `<button class="btn-big btn-gray" style="margin-top:12px;" onclick="window.open('mapa-fabrica.html','_blank')">
    <span class="ic" data-ic="grid"></span>VER MAPA DA FÁBRICA
  </button>
  <button class="btn-big btn-gray" style="margin-top:8px;" onclick="mostrarRelatorio()">
    <span class="ic" data-ic="history"></span>VER RELATÓRIO
  </button>`;

if(s.includes(oldBtnRelatorio)){
  s = s.replace(oldBtnRelatorio, newBtnRelatorio);
  console.log('PATCH OK: botão VER MAPA');
} else {
  console.log('PATCH: botão relatório não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH MAPA LINK COMPLETO!');
