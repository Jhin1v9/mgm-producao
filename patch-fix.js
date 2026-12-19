
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// PATCH 3 corrigido: teclado numérico
const oldPinPad = `<div class="pin-pad">
    <button onclick="pinAdd(1)">1</button><button onclick="pinAdd(2)">2</button><button onclick="pinAdd(3)">3</button>
    <button onclick="pinAdd(4)">4</button><button onclick="pinAdd(5)">5</button><button onclick="pinAdd(6)">6</button>
    <button onclick="pinAdd(7)">7</button><button onclick="pinAdd(8)">8</button><button onclick="pinAdd(9)">9</button>
    <button onclick="pinClear()">C</button><button onclick="pinAdd(0)">0</button><button onclick="pinDel()">&lt;</button>
  </div>`;

const newPinPad = `<div class="pin-pad" style="grid-template-columns:repeat(3,1fr);gap:8px;">
    <button onclick="pinAdd(1)">1</button><button onclick="pinAdd(2)">2</button><button onclick="pinAdd(3)">3</button>
    <button onclick="pinAdd(4)">4</button><button onclick="pinAdd(5)">5</button><button onclick="pinAdd(6)">6</button>
    <button onclick="pinAdd(7)">7</button><button onclick="pinAdd(8)">8</button><button onclick="pinAdd(9)">9</button>
    <button onclick="pinClear()" style="background:#dc2626;color:#fff;">C</button>
    <button onclick="pinAdd(0)">0</button>
    <button onclick="pinDel()" style="background:#4b5563;color:#fff;">⌫</button>
  </div>
  <button class="btn-big btn-green" style="margin-top:12px;" onclick="login()">
    <span class="ic" data-ic="check"></span>ENTRAR
  </button>`;

if(s.includes(oldPinPad)){
  s = s.replace(oldPinPad, newPinPad);
  console.log('PATCH 3 OK: teclado matrícula');
} else {
  console.log('PATCH 3: pin-pad não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH 3 CORRIGIDO!');
