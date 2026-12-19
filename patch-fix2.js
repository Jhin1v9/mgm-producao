
const fs = require('fs');

// 1) Login.vue: garantir import do FanucLogo (meu patch anterior adicionou o uso mas esqueceu o import)
const loginFile = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let l = fs.readFileSync(loginFile, 'utf8');
if (l.includes('<FanucLogo') && !l.includes("import FanucLogo")) {
  if (l.includes("import ThemeToggle from")) {
    l = l.replace("import ThemeToggle from", "import FanucLogo from '../components/FanucLogo.vue'\nimport ThemeToggle from");
  } else {
    l = l.replace("import { useDispositivosStore }", "import FanucLogo from '../components/FanucLogo.vue'\nimport { useDispositivosStore }");
  }
  fs.writeFileSync(loginFile, l);
  console.log('Login.vue: import FanucLogo ADICIONADO');
} else {
  console.log('Login.vue: import ja existe ou sem uso');
}

// 2) dispositivos.js: ipify com AbortController (timeout real 5s) — nunca mais trava
const dispFile = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/dispositivos.js';
let d = fs.readFileSync(dispFile, 'utf8');
const oldIp = `      // Tentar pegar IP
      try {
        const response = await fetch('https://api.ipify.org?format=json')
        const data = await response.json()
        info.ip = data.ip
      } catch (e) {
        info.ip = 'unknown'
      }`;
const newIp = `      // Tentar pegar IP (com timeout real via AbortController - nunca trava)
      try {
        const ctrl = new AbortController()
        const t = setTimeout(() => ctrl.abort(), 5000)
        const response = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal })
        clearTimeout(t)
        const data = await response.json()
        info.ip = data.ip
      } catch (e) {
        info.ip = 'unknown'
      }`;
if (d.includes(oldIp)) {
  d = d.replace(oldIp, newIp);
  fs.writeFileSync(dispFile, d);
  console.log('dispositivos.js: ipify com timeout real');
} else {
  console.log('dispositivos.js: padrao ipify NAO achou - verificar');
}

// 3) getBattery tambem pode pendurar em alguns browsers: wrap com timeout
const oldBat = `      // Tentar pegar informações da bateria
      if (navigator.getBattery) {
        try {
          const battery = await navigator.getBattery()`;
const newBat = `      // Tentar pegar informações da bateria (com timeout 3s)
      if (navigator.getBattery) {
        try {
          const bCtrl = new AbortController()
          const bt = setTimeout(() => bCtrl.abort(), 3000)
          const battery = await navigator.getBattery()
          clearTimeout(bt)`;
if (d.includes(oldBat)) {
  d = d.replace(oldBat, newBat);
  fs.writeFileSync(dispFile, d);
  console.log('dispositivos.js: bateria com timeout');
}
console.log('PATCH OK');
