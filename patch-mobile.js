
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// 1. Proibir zoom no viewport
const oldViewport = '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">';
const newViewport = '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover">';

if(s.includes(oldViewport)){
  s = s.replace(oldViewport, newViewport);
  console.log('PATCH 1 OK: viewport anti-zoom');
} else {
  console.log('PATCH 1: viewport não encontrado (pode já estar OK)');
}

// 2. Adicionar touch-action e overscroll-behavior no CSS
const oldBody = 'body{font-family:Arial,Helvetica,sans-serif;background:var(--bg);color:var(--txt);\n  min-height:100vh;max-width:640px;margin:0 auto;user-select:none;\n  font-variant-numeric:tabular-nums}';

const newBody = `body{font-family:Arial,Helvetica,sans-serif;background:var(--bg);color:var(--txt);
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

if(s.includes(oldBody)){
  s = s.replace(oldBody, newBody);
  console.log('PATCH 2 OK: body mobile-first');
} else {
  console.log('PATCH 2: body não encontrado');
}

// 3. Proibir zoom em inputs (PIN, etc)
const oldInput = 'input,select{width:100%;padding:13px;font-size:16px;border-radius:8px;\n  border:1px solid var(--border);background:var(--card2);color:var(--txt);margin-bottom:10px}';

const newInput = `input,select{width:100%;padding:16px;font-size:16px;border-radius:8px;
  border:1px solid var(--border);background:var(--card2);color:var(--txt);margin-bottom:10px;
  touch-action:manipulation;
  -webkit-appearance:none;
  appearance:none;
  user-select:text;
  -webkit-user-select:text}`;

if(s.includes(oldInput)){
  s = s.replace(oldInput, newInput);
  console.log('PATCH 3 OK: inputs mobile-first');
} else {
  console.log('PATCH 3: input não encontrado');
}

// 4. Melhorar botões pra touch
const oldBtn = 'button{font-family:inherit;border:none;cursor:pointer;border-radius:10px;\n  font-weight:bold;text-transform:uppercase;letter-spacing:.04em}';

const newBtn = `button{font-family:inherit;border:none;cursor:pointer;border-radius:10px;
  font-weight:bold;text-transform:uppercase;letter-spacing:.04em;
  touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
  min-height:44px;
  min-width:44px;
  padding:12px 20px;
  transition:transform .1s,opacity .1s}`;

if(s.includes(oldBtn)){
  s = s.replace(oldBtn, newBtn);
  console.log('PATCH 4 OK: botões touch-friendly');
} else {
  console.log('PATCH 4: button não encontrado');
}

// 5. Adicionar safe-area-inset pra iPhone notch
const oldRoot = ':root{\n  --bg:#eef0f3; --card:#ffffff; --card2:#f6f7f9; --border:#d5d9e0;\n  --txt:#1c2330; --mut:#67707e;\n  --orange:#e87722; --orange-d:#c95f14;\n  --green:#16a34a; --red:#dc2626; --yellow:#d97706;\n}';

const newRoot = `:root{
  --bg:#eef0f3; --card:#ffffff; --card2:#f6f7f9; --border:#d5d9e0;
  --txt:#1c2330; --mut:#67707e;
  --orange:#e87722; --orange-d:#c95f14;
  --green:#16a34a; --red:#dc2626; --yellow:#d97706;
  --safe-top:env(safe-area-inset-top,0px);
  --safe-bottom:env(safe-area-inset-bottom,0px);
  --safe-left:env(safe-area-inset-left,0px);
  --safe-right:env(safe-area-inset-right,0px);
}`;

if(s.includes(oldRoot)){
  s = s.replace(oldRoot, newRoot);
  console.log('PATCH 5 OK: safe-area iPhone');
} else {
  console.log('PATCH 5: root não encontrado');
}

// 6. Aplicar safe-area no padding das views
const oldView = '.view{display:none;min-height:100vh;flex-direction:column;padding:14px}';

const newView = `.view{display:none;min-height:100vh;flex-direction:column;
  padding:calc(14px + var(--safe-top)) calc(14px + var(--safe-right)) calc(14px + var(--safe-bottom)) calc(14px + var(--safe-left));
  padding-bottom:calc(20px + var(--safe-bottom));
  overflow-y:auto;
  -webkit-overflow-scrolling:touch}`;

if(s.includes(oldView)){
  s = s.replace(oldView, newView);
  console.log('PATCH 6 OK: views com safe-area');
} else {
  console.log('PATCH 6: view não encontrado');
}

fs.writeFileSync(file, s);
console.log('PATCH COMPLETO!');
