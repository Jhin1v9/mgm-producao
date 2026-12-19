
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
let s = fs.readFileSync(file, 'utf8');

// ==========================================
// 1. ADICIONAR SELETOR DE IDIOMAS NA TELA DE LOGIN
// ==========================================

const oldLoginHeader = `<div class="brand-row">
    <div class="brand-mark"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg></div>
    <div>
      <div class="brand-name">Tasukete Robots</div>
      <div class="brand-tag">Gestao de Producao — Solda Robotizada FANUC</div>
    </div>
  </div>`;

const newLoginHeader = `<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
    <div class="brand-row" style="margin-bottom:0;">
      <div class="brand-mark"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg></div>
      <div>
        <div class="brand-name">Tasukete Robots</div>
        <div class="brand-tag" id="brandTag">Gestão de Produção — Solda Robotizada FANUC</div>
      </div>
    </div>
    <!-- SELETOR DE IDIOMAS -->
    <div style="display:flex;gap:6px;" id="langSelector">
      <button onclick="setLang('pt')" style="background:none;border:2px solid var(--orange);border-radius:6px;padding:4px;cursor:pointer;" title="Português">
        <svg width="28" height="20" viewBox="0 0 28 20"><rect width="28" height="20" fill="#009C3B"/><polygon points="14,4 24,10 14,16 4,10" fill="#FFDF00"/><circle cx="14" cy="10" r="4" fill="#002776"/></svg>
      </button>
      <button onclick="setLang('es')" style="background:none;border:2px solid #e5e7eb;border-radius:6px;padding:4px;cursor:pointer;" title="Español">
        <svg width="28" height="20" viewBox="0 0 28 20"><rect width="28" height="20" fill="#AA151B"/><rect y="5" width="28" height="10" fill="#F1BF00"/></svg>
      </button>
      <button onclick="setLang('ca')" style="background:none;border:2px solid #e5e7eb;border-radius:6px;padding:4px;cursor:pointer;" title="Català">
        <svg width="28" height="20" viewBox="0 0 28 20"><rect width="28" height="20" fill="#FCDD09"/><rect y="8" width="28" height="4" fill="#DA121A"/></svg>
      </button>
    </div>
  </div>`;

if(s.includes(oldLoginHeader)){
  s = s.replace(oldLoginHeader, newLoginHeader);
  console.log('PATCH 1 OK: seletor de idiomas');
} else {
  console.log('PATCH 1: header não encontrado');
}

// ==========================================
// 2. SISTEMA DE TRADUÇÃO (i18n)
// ==========================================

const oldBoot = `/* ================= BOOT ================= */`;

const newBoot = `/* ================= INTERNACIONALIZAÇÃO (i18n) ================= */
let currentLang = localStorage.getItem('tasukete_lang') || 'pt';

const i18n = {
  pt: {
    // Login
    'Quem está produzindo hoje?': 'Quem está produzindo hoje?',
    'OU digite sua matrícula:': 'OU digite sua matrícula:',
    'ENTRAR': 'ENTRAR',
    'Primeiro acesso? Escolha sua matrícula': 'Primeiro acesso? Escolha sua matrícula',
    'Novo usuário (Admin)': 'Novo usuário (Admin)',
    'Digite sua matrícula': 'Digite sua matrícula',
    'Matrícula não encontrada': 'Matrícula não encontrada',
    'Usuário desativado': 'Usuário desativado',
    'Bem-vindo': 'Bem-vindo',

    // Wizard
    'Criar conta': 'Criar conta',
    'Passo 1 de 3 — Sua foto de perfil': 'Passo 1 de 3 — Sua foto de perfil',
    'FOTO DE PERFIL * (obrigatória)': 'FOTO DE PERFIL * (obrigatória)',
    'TIRAR FOTO / ESCOLHER': 'TIRAR FOTO / ESCOLHER',
    'PRÓXIMO': 'PRÓXIMO',
    'VOLTAR': 'VOLTAR',
    'Passo 2 de 3 — Seus dados': 'Passo 2 de 3 — Seus dados',
    'NOME COMPLETO *': 'NOME COMPLETO *',
    'ESCOLHA SUA MATRÍCULA *': 'ESCOLHA SUA MATRÍCULA *',
    'FUNÇÃO *': 'FUNÇÃO *',
    'Operário': 'Operário',
    'Supervisor': 'Supervisor',
    'Passo 3 de 3 — Confirmar': 'Passo 3 de 3 — Confirmar',
    'SOLICITAR APROVAÇÃO': 'SOLICITAR APROVAÇÃO',
    'Seu cadastro será enviado para o administrador aprovar.': 'Seu cadastro será enviado para o administrador aprovar.',
    'Tire uma foto de perfil primeiro': 'Tire uma foto de perfil primeiro',
    'Digite seu nome': 'Digite seu nome',
    'Escolha uma matrícula válida (2-6 dígitos)': 'Escolha uma matrícula válida (2-6 dígitos)',
    'Foto carregada!': 'Foto carregada!',

    // Confirmação
    'Solicitação enviada!': 'Solicitação enviada!',
    'Aguarde aprovação do administrador.': 'Aguarde aprovação do administrador.',
    'Verificaremos em breve e retornaremos uma resposta.': 'Verificaremos em breve e retornaremos uma resposta.',
    'OK, ENTENDI': 'OK, ENTENDI',

    // Produção
    'Produção': 'Produção',
    'BOA': 'BOA',
    'DEFEITO': 'DEFEITO',
    'RETRABALHO': 'RETRABALHO',
    'PARADA': 'PARADA',
    'INTERVALO': 'INTERVALO',
    'VOLTAR': 'VOLTAR',
    'FIM DE TURNO': 'FIM DE TURNO',
    'VER RELATÓRIO': 'VER RELATÓRIO',
    'VER MAPA DA FÁBRICA': 'VER MAPA DA FÁBRICA',

    // Status
    'PRODUZINDO': 'PRODUZINDO',
    'EM INTERVALO': 'EM INTERVALO',
    'PARADO': 'PARADO',

    // Admin
    'Painel admin': 'Painel admin',
    'Logs do sistema': 'Logs do sistema',
    'Solicitações pendentes': 'Solicitações pendentes',
    'Aprovar': 'Aprovar',
    'Rejeitar': 'Rejeitar',
    'Usuarios cadastrados': 'Usuarios cadastrados',

    // Erros
    'Erro ao entrar. Tente novamente.': 'Erro ao entrar. Tente novamente.',
    'Muitas tentativas. Aguarde 5 minutos.': 'Muitas tentativas. Aguarde 5 minutos.',
    'Bloqueado por excesso de tentativas': 'Bloqueado por excesso de tentativas',
  },

  es: {
    // Login
    'Quem está produzindo hoje?': '¿Quién está produciendo hoy?',
    'OU digite sua matrícula:': 'O ingrese su matrícula:',
    'ENTRAR': 'ENTRAR',
    'Primeiro acesso? Escolha sua matrícula': '¿Primer acceso? Elija su matrícula',
    'Novo usuário (Admin)': 'Nuevo usuario (Admin)',
    'Digite sua matrícula': 'Ingrese su matrícula',
    'Matrícula não encontrada': 'Matrícula no encontrada',
    'Usuário desativado': 'Usuario desactivado',
    'Bem-vindo': 'Bienvenido',

    // Wizard
    'Criar conta': 'Crear cuenta',
    'Passo 1 de 3 — Sua foto de perfil': 'Paso 1 de 3 — Su foto de perfil',
    'FOTO DE PERFIL * (obrigatória)': 'FOTO DE PERFIL * (obligatoria)',
    'TIRAR FOTO / ESCOLHER': 'TOMAR FOTO / ELEGIR',
    'PRÓXIMO': 'SIGUIENTE',
    'VOLTAR': 'ATRÁS',
    'Passo 2 de 3 — Seus dados': 'Paso 2 de 3 — Sus datos',
    'NOME COMPLETO *': 'NOMBRE COMPLETO *',
    'ESCOLHA SUA MATRÍCULA *': 'ELIJA SU MATRÍCULA *',
    'FUNÇÃO *': 'FUNCIÓN *',
    'Operário': 'Operario',
    'Supervisor': 'Supervisor',
    'Passo 3 de 3 — Confirmar': 'Paso 3 de 3 — Confirmar',
    'SOLICITAR APROVAÇÃO': 'SOLICITAR APROBACIÓN',
    'Seu cadastro será enviado para o administrador aprovar.': 'Su registro será enviado al administrador para aprobar.',
    'Tire uma foto de perfil primeiro': 'Tome una foto de perfil primero',
    'Digite seu nome': 'Ingrese su nombre',
    'Escolha uma matrícula válida (2-6 dígitos)': 'Elija una matrícula válida (2-6 dígitos)',
    'Foto carregada!': '¡Foto cargada!',

    // Confirmação
    'Solicitação enviada!': '¡Solicitud enviada!',
    'Aguarde aprovação do administrador.': 'Espere la aprobación del administrador.',
    'Verificaremos em breve e retornaremos uma resposta.': 'Verificaremos pronto y le daremos una respuesta.',
    'OK, ENTENDI': 'OK, ENTENDIDO',

    // Produção
    'Produção': 'Producción',
    'BOA': 'BUENA',
    'DEFEITO': 'DEFECTO',
    'RETRABALHO': 'RETRABAJO',
    'PARADA': 'PARADA',
    'INTERVALO': 'INTERVALO',
    'VOLTAR': 'ATRÁS',
    'FIM DE TURNO': 'FIN DE TURNO',
    'VER RELATÓRIO': 'VER INFORME',
    'VER MAPA DA FÁBRICA': 'VER MAPA DE FÁBRICA',

    // Status
    'PRODUZINDO': 'PRODUCIENDO',
    'EM INTERVALO': 'EN INTERVALO',
    'PARADO': 'DETENIDO',

    // Admin
    'Painel admin': 'Panel admin',
    'Logs do sistema': 'Registros del sistema',
    'Solicitações pendentes': 'Solicitudes pendientes',
    'Aprovar': 'Aprobar',
    'Rejeitar': 'Rechazar',
    'Usuarios cadastrados': 'Usuarios registrados',

    // Erros
    'Erro ao entrar. Tente novamente.': 'Error al entrar. Intente nuevamente.',
    'Muitas tentativas. Aguarde 5 minutos.': 'Demasiados intentos. Espere 5 minutos.',
    'Bloqueado por excesso de tentativas': 'Bloqueado por exceso de intentos',
  },

  ca: {
    // Login
    'Quem está produzindo hoje?': 'Qui està produint avui?',
    'OU digite sua matrícula:': 'O introduïu la vostra matrícula:',
    'ENTRAR': 'ENTRAR',
    'Primeiro acesso? Escolha sua matrícula': 'Primer accés? Trieu la vostra matrícula',
    'Novo usuário (Admin)': 'Nou usuari (Admin)',
    'Digite sua matrícula': 'Introduïu la vostra matrícula',
    'Matrícula não encontrada': 'Matrícula no trobada',
    'Usuário desativado': 'Usuari desactivat',
    'Bem-vindo': 'Benvingut',

    // Wizard
    'Criar conta': 'Crear compte',
    'Passo 1 de 3 — Sua foto de perfil': 'Pas 1 de 3 — La vostra foto de perfil',
    'FOTO DE PERFIL * (obrigatória)': 'FOTO DE PERFIL * (obligatòria)',
    'TIRAR FOTO / ESCOLHER': 'FER FOTO / TRIAR',
    'PRÓXIMO': 'SEGÜENT',
    'VOLTAR': 'ENRERE',
    'Passo 2 de 3 — Seus dados': 'Pas 2 de 3 — Les vostres dades',
    'NOME COMPLETO *': 'NOM COMPLET *',
    'ESCOLHA SUA MATRÍCULA *': 'TRIEU LA VOSTRA MATRÍCULA *',
    'FUNÇÃO *': 'FUNCIÓ *',
    'Operário': 'Operari',
    'Supervisor': 'Supervisor',
    'Passo 3 de 3 — Confirmar': 'Pas 3 de 3 — Confirmar',
    'SOLICITAR APROVAÇÃO': 'SOL·LICITAR APROVACIÓ',
    'Seu cadastro será enviado para o administrador aprovar.': 'El vostre registre s\'enviarà a l\'administrador per aprovar.',
    'Tire uma foto de perfil primeiro': 'Feu una foto de perfil primer',
    'Digite seu nome': 'Introduïu el vostre nom',
    'Escolha uma matrícula válida (2-6 dígitos)': 'Trieu una matrícula vàlida (2-6 dígits)',
    'Foto carregada!': 'Foto carregada!',

    // Confirmação
    'Solicitação enviada!': 'Sol·licitud enviada!',
    'Aguarde aprovação do administrador.': 'Espereu l\'aprovació de l\'administrador.',
    'Verificaremos em breve e retornaremos uma resposta.': 'Verificarem aviat i us donarem una resposta.',
    'OK, ENTENDI': 'OK, ENTÈS',

    // Produção
    'Produção': 'Producció',
    'BOA': 'BONA',
    'DEFEITO': 'DEFECTE',
    'RETRABALHO': 'RETREBALL',
    'PARADA': 'PARADA',
    'INTERVALO': 'INTERVAL',
    'VOLTAR': 'ENRERE',
    'FIM DE TURNO': 'FI DE TORN',
    'VER RELATÓRIO': 'VEURE INFORME',
    'VER MAPA DA FÁBRICA': 'VEURE MAPA DE FÀBRICA',

    // Status
    'PRODUZINDO': 'PRODUÏNT',
    'EM INTERVALO': 'EN INTERVAL',
    'PARADO': 'ATURAT',

    // Admin
    'Painel admin': 'Tauler admin',
    'Logs do sistema': 'Registres del sistema',
    'Solicitações pendentes': 'Sol·licituds pendents',
    'Aprovar': 'Aprovar',
    'Rejeitar': 'Rebutjar',
    'Usuarios cadastrados': 'Usuaris registrats',

    // Erros
    'Erro ao entrar. Tente novamente.': 'Error en entrar. Intenteu de nou.',
    'Muitas tentativas. Aguarde 5 minutos.': 'Massa intents. Espereu 5 minuts.',
    'Bloqueado por excesso de tentativas': 'Bloquejat per excés d\'intents',
  }
};

function t(key) {
  return i18n[currentLang][key] || i18n['pt'][key] || key;
}

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('tasukete_lang', lang);

  // Atualizar borda dos botões
  document.querySelectorAll('#langSelector button').forEach(btn => {
    btn.style.borderColor = '#e5e7eb';
  });
  event.target.style.borderColor = 'var(--orange)';

  // Atualizar textos
  aplicarTraducoes();

  toast('Idioma: ' + (lang === 'pt' ? 'Português' : lang === 'es' ? 'Español' : 'Català'));
}

function aplicarTraducoes() {
  // Atualizar textos fixos
  const elementos = {
    'brandTag': 'Gestão de Produção — Solda Robotizada FANUC',
  };

  // Aplicar traduções em elementos com data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
}

// Aplicar idioma salvo ao carregar
document.addEventListener('DOMContentLoaded', () => {
  aplicarTraducoes();
});

/* ================= BOOT ================= */`;

if(s.includes(oldBoot)){
  s = s.replace(oldBoot, newBoot);
  console.log('PATCH 2 OK: sistema de tradução');
} else {
  console.log('PATCH 2: boot não encontrado');
}

// ==========================================
// 3. MENSAGEM DE CONFIRMAÇÃO DO WIZARD
// ==========================================

const oldSolicitarFim = `  toast('Solicitação enviada! Aguarde aprovação do admin.');vib(50);

  // Voltar pra tela de login
  document.getElementById('emNome').value='';
  document.getElementById('emMatricula').value='';
  show('v-login');`;

const newSolicitarFim = `  // Mostrar tela de confirmação
  mostrarConfirmacaoSolicitacao(nome, matricula);

  // Log
  await registrarLog('solicitacao', 'Nova solicitação de cadastro: '+nome+' (matrícula: '+matricula+')', {nome, matricula});`;

if(s.includes(oldSolicitarFim)){
  s = s.replace(oldSolicitarFim, newSolicitarFim);
  console.log('PATCH 3 OK: confirmação do wizard');
}

// Adicionar função de confirmação
const oldBoot2 = `/* ================= BOOT ================= */`;
const newBoot2 = `/* ================= CONFIRMAÇÃO DE SOLICITAÇÃO ================= */
function mostrarConfirmacaoSolicitacao(nome, matricula) {
  // Criar modal de confirmação
  const modal = document.createElement('div');
  modal.id = 'modalConfirmacao';
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:999;display:flex;align-items:center;justify-content:center;padding:20px;';

  modal.innerHTML = \`
    <div style="background:#fff;border-radius:16px;padding:24px;max-width:400px;width:100%;text-align:center;">
      <div style="width:80px;height:80px;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;">
        <span style="font-size:40px;">✓</span>
      </div>
      <h2 style="margin-bottom:8px;color:#16a34a;">\${t('Solicitação enviada!')}</h2>
      <p style="color:#6b7280;margin-bottom:8px;">
        \${t('Aguarde aprovação do administrador.')}
      </p>
      <p style="color:#9ca3af;font-size:13px;margin-bottom:20px;">
        \${t('Verificaremos em breve e retornaremos uma resposta.')}
      </p>
      <div style="background:#f3f4f6;border-radius:8px;padding:12px;margin-bottom:16px;">
        <div style="font-weight:bold;">\${nome}</div>
        <div style="color:#6b7280;font-size:13px;">\${t('Matrícula')}: \${matricula}</div>
      </div>
      <button onclick="fecharConfirmacao()" style="width:100%;padding:14px;background:var(--orange);color:#fff;border:none;border-radius:8px;font-weight:bold;font-size:16px;cursor:pointer;">
        \${t('OK, ENTENDI')}
      </button>
    </div>
  \`;

  document.body.appendChild(modal);
}

function fecharConfirmacao() {
  const modal = document.getElementById('modalConfirmacao');
  if(modal) modal.remove();

  // Limpar wizard e voltar pro login
  wizardFoto = null;
  document.getElementById('emNome').value = '';
  document.getElementById('emMatricula').value = '';
  document.getElementById('fotoPreview').style.display = 'none';
  document.getElementById('fotoPreviewContainer').style.display = 'flex';
  document.getElementById('btnStep1').disabled = true;

  show('v-login');
}

/* ================= BOOT ================= */`;

if(s.includes(oldBoot2)){
  s = s.replace(oldBoot2, newBoot2);
  console.log('PATCH 3b OK: função de confirmação');
}

fs.writeFileSync(file, s);
console.log('PATCH IDIOMAS COMPLETO!');
