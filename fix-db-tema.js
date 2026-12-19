
const fs = require('fs');
const path = require('path');
const srcDir = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src';

// 1) BUMP IndexedDB version 6/7/8 -> 9 em todos os arquivos JS do src
function walk(dir) {
  const files = fs.readdirSync(dir);
  let changed = 0;
  for (const f of files) {
    const p = path.join(dir, f);
    const stat = fs.statSync(p);
    if (stat.isDirectory()) { changed += walk(p); }
    else if (p.endsWith('.js')) {
      let c = fs.readFileSync(p, 'utf8');
      const orig = c;
      c = c.split("indexedDB.open('tasukete', 6)").join("indexedDB.open('tasukete', 9)");
      c = c.split("indexedDB.open('tasukete', 7)").join("indexedDB.open('tasukete', 9)");
      c = c.split("indexedDB.open('tasukete', 8)").join("indexedDB.open('tasukete', 9)");
      if (c !== orig) { fs.writeFileSync(p, c); console.log('DB v9:', f); changed++; }
    }
  }
  return changed;
}
console.log('Arquivos ajustados:', walk(srcDir));

// 2) FIX TEMA: remover :class dark do #app (conflito) — tema sobe pro <html> e body
const appFile = path.join(srcDir, 'App.vue');
let app = fs.readFileSync(appFile, 'utf8');
app = app.replace('<div id="app" :class="{ \'dark\': temaStore.isEscuro }">', '<div id="app">');
fs.writeFileSync(appFile, app);
console.log('App.vue: :class dark removido do #app');

// 3) FIX TEMA STORE: aplicar tambem data-theme no body (heranca garantida)
const temaFile = path.join(srcDir, 'stores', 'tema.js');
let tema = fs.readFileSync(temaFile, 'utf8');
const oldAplicar = `    aplicarTema() {
      const root = document.documentElement

      if (this.tema === 'escuro') {
        root.classList.add('dark')
        root.setAttribute('data-theme', 'dark')
      } else {
        root.classList.remove('dark')
        root.setAttribute('data-theme', 'light')
      }
    },`;
const newAplicar = `    aplicarTema() {
      const root = document.documentElement

      if (this.tema === 'escuro') {
        root.classList.add('dark')
        root.setAttribute('data-theme', 'dark')
      } else {
        root.classList.remove('dark')
        root.setAttribute('data-theme', 'light')
      }

      // Forca atualizacao do body (heranca das variaveis CSS)
      if (document.body) {
        document.body.setAttribute('data-theme', this.tema)
      }
    },`;
if (tema.includes(oldAplicar)) {
  tema = tema.replace(oldAplicar, newAplicar);
  fs.writeFileSync(temaFile, tema);
  console.log('tema.js: body data-theme adicionado');
}

// 4) App.vue style: garantir que body reage a [data-theme] tambem
if (!app.includes('body[data-theme="escuro"]') && app.includes('body {')) {
  // as variaveis .dark ja sobem pro html; nada mais necessario no body
}
console.log('PATCH FIX COMPLETO!');
