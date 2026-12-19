
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// Corrigir setLang() — adicionar event como parâmetro
const oldSetLang = `function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('tasukete_lang', lang);

  // Atualizar borda dos botões
  document.querySelectorAll('#langSelector button').forEach(btn => {
    btn.style.borderColor = '#e5e7eb';
  });
  event.target.style.borderColor = 'var(--orange)';`;

const newSetLang = `function setLang(lang, event) {
  currentLang = lang;
  localStorage.setItem('tasukete_lang', lang);

  // Atualizar borda dos botões
  document.querySelectorAll('#langSelector button').forEach(btn => {
    btn.style.borderColor = '#e5e7eb';
  });
  if(event && event.target) {
    event.target.style.borderColor = 'var(--orange)';
  }`;

if(s.includes(oldSetLang)){
  s = s.replace(oldSetLang, newSetLang);
  console.log('PATCH 1 OK: setLang com event');
} else {
  console.log('PATCH 1: setLang não encontrado');
}

// Corrigir chamadas dos botões pra passar event
const oldBtnPt = `<button onclick="setLang('pt')"`;
const newBtnPt = `<button onclick="setLang('pt', event)"`;
if(s.includes(oldBtnPt)){
  s = s.replace(oldBtnPt, newBtnPt);
  console.log('PATCH 2 OK: botão PT');
}

const oldBtnEs = `<button onclick="setLang('es')"`;
const newBtnEs = `<button onclick="setLang('es', event)"`;
if(s.includes(oldBtnEs)){
  s = s.replace(oldBtnEs, newBtnEs);
  console.log('PATCH 3 OK: botão ES');
}

const oldBtnCa = `<button onclick="setLang('ca')"`;
const newBtnCa = `<button onclick="setLang('ca', event)"`;
if(s.includes(oldBtnCa)){
  s = s.replace(oldBtnCa, newBtnCa);
  console.log('PATCH 4 OK: botão CA');
}

// Adicionar log no setLang pra debug
const oldSetLang2 = `  // Atualizar textos
  aplicarTraducoes();`;

const newSetLang2 = `  console.log('[i18n] Idioma alterado para:', lang);

  // Atualizar textos
  aplicarTraducoes();`;

if(s.includes(oldSetLang2)){
  s = s.replace(oldSetLang2, newSetLang2);
  console.log('PATCH 5 OK: log no setLang');
}

fs.writeFileSync(file, s);
console.log('PATCH SETLANG COMPLETO!');
