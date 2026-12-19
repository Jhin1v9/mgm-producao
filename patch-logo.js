
const fs = require('fs');

// Login.vue: trocar o 'T' laranja pelo robo FANUC
const loginFile = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let l = fs.readFileSync(loginFile, 'utf8');
l = l.replace('<div class="logo">T</div>', '<FanucLogo :size="52" />');
if (!l.includes('FanucLogo')) {
  l = l.replace("import ThemeToggle", "import FanucLogo from '../components/FanucLogo.vue'\nimport ThemeToggle");
}
fs.writeFileSync(loginFile, l);
console.log('Login.vue: logo FANUC');

// App.vue: no header se houver logo T
const appFile = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/App.vue';
let a = fs.readFileSync(appFile, 'utf8');
if (a.includes('>T<') && !a.includes('FanucLogo')) {
  a = a.replace('>T<', '');
  a = a.replace('<div class="logo"', '<FanucLogo :size="40" :soldando="false" /><div style="display:none" class="logo"');
  a = a.replace("import ThemeToggle", "import FanucLogo from './components/FanucLogo.vue'\nimport ThemeToggle");
}
fs.writeFileSync(appFile, a);
console.log('App.vue ok');
