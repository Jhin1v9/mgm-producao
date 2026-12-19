
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// FIX 1: BODY — Remover position:fixed e overflow:hidden, manter anti-zoom
// ==========================================

const oldBody = `body{font-family:Arial,Helvetica,sans-serif;background:var(--bg);color:var(--txt);
  min-height:100vh;max-width:640px;margin:0 auto;user-select:none;
  font-variant-numeric:tabular-nums;
  touch-action:manipulation;
  overscroll-behavior:none;
  -webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;
  -webkit-touch-callout:none;
  position:fixed;
  width:100%;
  height:100%;
  overflow:hidden;
  -webkit-text-size-adjust:100%}`;

const newBody = `body{font-family:Arial,Helvetica,sans-serif;background:var(--bg);color:var(--txt);
  min-height:100vh;max-width:640px;margin:0 auto;user-select:none;
  font-variant-numeric:tabular-nums;
  touch-action:pan-y;
  overscroll-behavior-y:contain;
  -webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;
  -webkit-touch-callout:none;
  -webkit-text-size-adjust:100%;
  overflow-x:hidden;
  overflow-y:auto;
  -webkit-overflow-scrolling:touch}`;

if(s.includes(oldBody)){
  s = s.replace(oldBody, newBody);
  console.log('FIX 1 OK: body scroll restaurado');
} else {
  // Tentar encontrar versão alternativa
  const altBody = s.match(/body\{[^}]+\}/);
  if(altBody && altBody[0].includes('position:fixed')){
    console.log('FIX 1: encontrado body alternativo com position:fixed');
    console.log('Body atual:', altBody[0].slice(0, 200));
  } else {
    console.log('FIX 1: body não encontrado ou já sem position:fixed');
  }
}

// ==========================================
// FIX 2: VIEW — Garantir scroll vertical funciona
// ==========================================

const oldView = `.view{display:none;min-height:100vh;flex-direction:column;
  padding:calc(14px + var(--safe-top)) calc(14px + var(--safe-right)) calc(14px + var(--safe-bottom)) calc(14px + var(--safe-left));
  padding-bottom:calc(20px + var(--safe-bottom));
  overflow-y:auto;
  -webkit-overflow-scrolling:touch}`;

const newView = `.view{display:none;min-height:100vh;flex-direction:column;
  padding:calc(14px + var(--safe-top)) calc(14px + var(--safe-right)) calc(14px + var(--safe-bottom)) calc(14px + var(--safe-left));
  padding-bottom:calc(20px + var(--safe-bottom));
  overflow-y:visible;
  -webkit-overflow-scrolling:touch}`;

if(s.includes(oldView)){
  s = s.replace(oldView, newView);
  console.log('FIX 2 OK: view overflow-y visible');
} else {
  console.log('FIX 2: view não encontrada ou já ok');
}

// ==========================================
// FIX 3: Adicionar classe .view.on com scroll garantido
// ==========================================

const oldViewOn = `.view.on{display:flex}`;
const newViewOn = `.view.on{display:flex;animation:fadeIn .2s ease}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}`;

if(s.includes(oldViewOn)){
  s = s.replace(oldViewOn, newViewOn);
  console.log('FIX 3 OK: animação suave ao trocar de view');
}

fs.writeFileSync(file, s);
console.log('FIX SCROLL COMPLETO!');
