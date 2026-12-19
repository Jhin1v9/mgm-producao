
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

console.log('=== VERIFICAÇÃO CSS PÓS-FIX ===');

// Check 1: Body não tem position:fixed
const bodyMatch = s.match(/body\{[^}]+\}/);
if(bodyMatch){
  const hasFixed = bodyMatch[0].includes('position:fixed');
  const hasOverflowHidden = bodyMatch[0].includes('overflow:hidden');
  const hasOverflowYAuto = bodyMatch[0].includes('overflow-y:auto');
  console.log('1. Body position:fixed:', hasFixed ? '❌ AINDA TEM' : '✅ REMOVIDO');
  console.log('2. Body overflow:hidden:', hasOverflowHidden ? '❌ AINDA TEM' : '✅ REMOVIDO');
  console.log('3. Body overflow-y:auto:', hasOverflowYAuto ? '✅ PRESENTE' : '❌ FALTA');
}

// Check 2: View tem overflow-y:visible
const viewMatch = s.match(/\.view\{[^}]+\}/);
if(viewMatch){
  const hasOverflowVisible = viewMatch[0].includes('overflow-y:visible');
  const hasOverflowAuto = viewMatch[0].includes('overflow-y:auto');
  console.log('4. View overflow-y:visible:', hasOverflowVisible ? '✅ PRESENTE' : (hasOverflowAuto ? '⚠️ AUTO (pode funcionar)' : '❌ FALTA'));
}

// Check 3: Anti-zoom ainda presente
const hasUserScalable = s.includes('user-scalable=no');
const hasTouchAction = s.includes('touch-action');
console.log('5. Anti-zoom (user-scalable=no):', hasUserScalable ? '✅ PRESENTE' : '❌ FALTA');
console.log('6. Touch-action:', hasTouchAction ? '✅ PRESENTE' : '❌ FALTA');

// Check 4: Safe-area ainda presente
const hasSafeArea = s.includes('safe-area-inset');
console.log('7. Safe-area iPhone:', hasSafeArea ? '✅ PRESENTE' : '❌ FALTA');

console.log('=== FIM DA VERIFICAÇÃO ===');
