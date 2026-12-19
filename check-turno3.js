
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

const checks = [
  { nome: '1. Store turnos', ok: s.includes("createObjectStore('turnos'") },
  { nome: '2. Store turno_usuarios', ok: s.includes("createObjectStore('turno_usuarios'") },
  { nome: '3. getTurnoAtual()', ok: s.includes('function getTurnoAtual') },
  { nome: '4. getTurnoAberto()', ok: s.includes('function getTurnoAberto') },
  { nome: '5. criarTurno()', ok: s.includes('function criarTurno') },
  { nome: '6. registrarUsuarioNoTurno()', ok: s.includes('function registrarUsuarioNoTurno') },
  { nome: '7. detectarParceiros()', ok: s.includes('function detectarParceiros') },
  { nome: '8. solicitarFimTurno()', ok: s.includes('function solicitarFimTurno') },
  { nome: '9. Turno integrado no login', ok: s.includes('registrarUsuarioNoTurno(turno.id') },
  { nome: '10. Detecção de parceiros no login', ok: s.includes('detectarParceiros(turno.id') },
  { nome: '11. Botão FIM DE TURNO', ok: s.includes('fimDeTurno()') && s.includes('FIM DE TURNO') },
  { nome: '12. Função fimDeTurno()', ok: s.includes('async function fimDeTurno') },
];

console.log('=== VERIFICAÇÃO TURNO 3 ===');
let ok = 0;
for (const c of checks) {
  console.log((c.ok ? '✅' : '❌') + ' ' + c.nome);
  if (c.ok) ok++;
}
console.log('=== ' + ok + '/' + checks.length + ' OK ===');
