
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/components/ThemeToggle.vue';
let s = fs.readFileSync(file, 'utf8');

// 1) Template: classes + eventos
const oldBtn = `<button 
    @click="temaStore.toggleTema()" 
    class="theme-toggle"
    :class="{ 'dark': temaStore.isEscuro }"`;
const newBtn = `<button 
    @click="onClick" 
    @mouseenter="revelar"
    class="theme-toggle"
    :class="{ 'dark': temaStore.isEscuro, 'visivel': visivel }"`;

if (s.includes(oldBtn)) {
  s = s.replace(oldBtn, newBtn);
  console.log('PATCH 1 OK: template');
} else {
  console.log('PATCH 1 FALHOU');
}

// 2) Script: estado visivel + timer
const oldScript = `const temaStore = useTemaStore()`;
const newScript = `const temaStore = useTemaStore()

// Modo fantasma: quase invisivel, aparece ao clicar/passar o mouse
const visivel = ref(false)
let esconderTimer = null

function revelar() {
  visivel.value = true
  clearTimeout(esconderTimer)
  esconderTimer = setTimeout(() => { visivel.value = false }, 3000)
}

function onClick() {
  revelar()
  temaStore.toggleTema()
}`;

if (s.includes(oldScript)) {
  s = s.replace(oldScript, newScript);
  // garantir import do ref
  if (!s.includes("import { ref } from 'vue'")) {
    s = s.replace("import { useTemaStore }", "import { ref } from 'vue'\nimport { useTemaStore }");
  }
  console.log('PATCH 2 OK: script');
} else {
  console.log('PATCH 2 FALHOU');
}

// 3) CSS: opacidade fantasma
const oldCss = `.theme-toggle {
  width: 60px;`;
const newCss = `.theme-toggle {
  opacity: 0.18;
  transition: opacity 0.5s ease;
}

.theme-toggle.visivel,
.theme-toggle:active {
  opacity: 1;
}

.theme-toggle {
  width: 60px;`;

if (s.includes(oldCss)) {
  s = s.replace(oldCss, newCss);
  console.log('PATCH 3 OK: css');
} else {
  console.log('PATCH 3 FALHOU');
}

fs.writeFileSync(file, s);
console.log('PATCH TOGGLE FANTASMA COMPLETO!');
