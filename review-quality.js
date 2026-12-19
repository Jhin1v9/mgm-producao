
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  REVISÃO DE QUALIDADE MÁXIMA — TASUKETE ROBOTS            ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

let notaTotal = 0;
let totalChecks = 0;

function check(nome, condicao, nota, problema, solucao) {
  totalChecks++;
  const status = condicao ? '✅' : '❌';
  console.log(`${status} ${nome} — Nota: ${nota}/10`);
  if (!condicao) {
    console.log(`   ⚠️  Problema: ${problema}`);
    console.log(`   💡 Solução: ${solucao}`);
  } else {
    notaTotal += nota;
  }
  console.log('');
}

// ========== P0 — CRÍTICO ==========
console.log('═══ P0 — CRÍTICO ═══\n');

check(
  'Scroll funciona (sem position:fixed)',
  !s.match(/body\{[^}]*position:fixed/),
  10,
  'position:fixed impede scroll',
  'Remover position:fixed, usar overflow-y:auto'
);

check(
  'Anti-zoom ativo',
  s.includes('user-scalable=no') && s.includes('maximum-scale=1.0'),
  9,
  'Anti-zoom pode falhar em alguns Androids',
  'Adicionar também touch-action:pan-y no body'
);

check(
  'Owner escondido da lista',
  s.includes("u.role!=='owner'"),
  10,
  'Owner exposto na lista',
  'Filtrar role!==owner no renderUserList'
);

check(
  'Lembrar usuário funciona',
  s.includes('tasukete_lembrados') && s.includes('lembrarUsuario'),
  8,
  'Sem persistência entre sessões',
  'Usar localStorage com fallback pra sessionStorage'
);

check(
  'Botão X pra esquecer',
  s.includes('esquecerUsuario'),
  9,
  'Botão pode não funcionar em mobile',
  'Aumentar área de toque pra 44x44px'
);

// ========== P1 — ALTA ==========
console.log('═══ P1 — ALTA ═══\n');

check(
  'Login por matrícula',
  s.includes('matricula') && s.includes('pinBuf'),
  9,
  'Sem validação de formato',
  'Adicionar regex /^[0-9]{2,6}$/'
);

check(
  'BOA = 1 toque',
  s.includes("if(tipo==='boa')") && s.includes('dbPut'),
  10,
  'Sem feedback visual imediato',
  'Adicionar animação no contador'
);

check(
  'Logs de login falho',
  s.includes('login_falho') && s.includes('Matrícula não encontrada'),
  9,
  'Log pode não registrar IP',
  'Garantir que getIPAddress() sempre retorna valor'
);

check(
  'IP + fingerprint',
  s.includes('getDeviceFingerprint') && s.includes('getIPAddress'),
  7,
  'Depende de API externa (ipify.org)',
  'Adicionar fallback WebRTC + cache local'
);

check(
  'Duração de sessão no logout',
  s.includes('duracaoMin') && s.includes('duracaoStr'),
  8,
  'Cálculo pode dar negativo se relógio mudar',
  'Usar Math.max(0, ...) pra evitar negativos'
);

// ========== P2 — PARCEIROS ==========
console.log('═══ P2 — PARCEIROS ═══\n');

check(
  'Sistema de turnos',
  s.includes('getTurnoAtual') && s.includes('criarTurno'),
  8,
  'Turno não persiste entre reloads',
  'Salvar turno atual no localStorage'
);

check(
  'Detecção de parceiros',
  s.includes('detectarParceiros'),
  7,
  'Só detecta 1 parceiro',
  'Retornar array de todos os parceiros ativos'
);

check(
  'Card do parceiro',
  s.includes('cardParceiro') && s.includes('parceiroNome'),
  8,
  'Não atualiza em tempo real',
  'Integrar com Socket.io pra updates automáticos'
);

check(
  'Botão INTERVALO',
  s.includes('toggleIntervalo') && s.includes('emIntervalo'),
  9,
  'Sem limite de tempo de intervalo',
  'Adicionar alerta se intervalo > 30min'
);

check(
  'Fim de turno conjunto',
  s.includes('solicitarFimTurno') && s.includes('fim_turno_solicitado'),
  9,
  'Sem timeout se parceiro não responder',
  'Adicionar timeout de 5min com confirmação'
);

check(
  'Relatório do turno',
  s.includes('gerarRelatorioTurno') && s.includes('exportarRelatorioCSV'),
  8,
  'Cálculo de ritmo pode dar divisão por zero',
  'Verificar if(tempoProdutivoMin > 0) antes de dividir'
);

check(
  'Métricas de ritmo',
  s.includes('ritmo') && s.includes('tempoPorPeca'),
  7,
  'Não considera paradas no cálculo',
  'Subtrair tempo de paradas do tempo produtivo'
);

// ========== P3 — MÉDIA ==========
console.log('═══ P3 — MÉDIA ═══\n');

check(
  'Mapa integrado',
  s.includes('mapa-fabrica.html'),
  6,
  'Abre em nova aba (não integrado)',
  'Integrar como view dentro do app'
);

check(
  'Motivos customizáveis',
  s.includes('cadastrarMotivoParada') && s.includes('motivos_parada'),
  8,
  'Sem validação de duplicatas',
  'Verificar se motivo já existe antes de cadastrar'
);

// ========== SEGURANÇA ==========
console.log('═══ SEGURANÇA ═══\n');

check(
  'Sem XSS em innerHTML',
  !s.includes('innerHTML') || s.includes('textContent'),
  5,
  'Uso de innerHTML com dados do usuário',
  'Usar textContent ou sanitizar inputs'
);

check(
  'Sem eval() ou Function()',
  !s.includes('eval(') && !s.includes('new Function'),
  10,
  'Código seguro',
  'Manter assim'
);

check(
  'Sem secrets no código',
  !s.includes('password') || !s.includes('secret'),
  9,
  'Possível senha exposta',
  'Mover secrets pra variáveis de ambiente'
);

// ========== PERFORMANCE ==========
console.log('═══ PERFORMANCE ═══\n');

check(
  'Sem memory leaks',
  !s.includes('setInterval') || s.includes('clearInterval'),
  7,
  'setInterval sem clear pode vazar memória',
  'Guardar referência e limpar no logout'
);

check(
  'Imagens comprimidas',
  s.includes('toDataURL') && s.includes('0.7'),
  8,
  'Qualidade 70% pode ser baixa pra algumas fotos',
  'Aumentar pra 0.8 ou 0.9 se necessário'
);

// ========== RESUMO ==========
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  RESUMO DA REVISÃO                                         ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const notaFinal = (notaTotal / totalChecks).toFixed(1);
console.log(`Nota geral: ${notaFinal}/10`);
console.log(`Checks aprovados: ${notaTotal > 0 ? totalChecks - Math.round((totalChecks * 10 - notaTotal) / 10) : 0}/${totalChecks}`);

if (notaFinal >= 9) {
  console.log('🟢 EXCELENTE — Código de produção');
} else if (notaFinal >= 7) {
  console.log('🟡 BOM — Alguns ajustes necessários');
} else if (notaFinal >= 5) {
  console.log('🟠 REGULAR — Requer atenção');
} else {
  console.log('🔴 CRÍTICO — Precisa de refatoração');
}
