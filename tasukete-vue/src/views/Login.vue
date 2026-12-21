<template>
  <div class="login-container">
    <!-- Header com seletor de idiomas -->
    <div class="header">
      <div class="brand">
        <FanucLogo :size="84" />
        <div>
          <h1>Tasukete Robots</h1>
          <p>Gestão de Produção — Solda Robotizada FANUC</p>
        </div>
      </div>

      <!-- Seletor de idiomas com bandeiras -->
      <div class="lang-selector">
        <button 
          @click="setLang('pt')"
          :class="{ active: currentLang === 'pt' }"
          class="lang-btn"
          title="Português"
        >
          <svg width="28" height="20" viewBox="0 0 28 20">
            <rect width="28" height="20" fill="#009C3B"/>
            <polygon points="14,4 24,10 14,16 4,10" fill="#FFDF00"/>
            <circle cx="14" cy="10" r="4" fill="#002776"/>
          </svg>
        </button>
        <button 
          @click="setLang('es')"
          :class="{ active: currentLang === 'es' }"
          class="lang-btn"
          title="Español"
        >
          <svg width="28" height="20" viewBox="0 0 28 20">
            <rect width="28" height="20" fill="#AA151B"/>
            <rect y="5" width="28" height="10" fill="#F1BF00"/>
          </svg>
        </button>
        <button 
          @click="setLang('ca')"
          :class="{ active: currentLang === 'ca' }"
          class="lang-btn"
          title="Català"
        >
          <svg width="28" height="20" viewBox="0 0 810 540" preserveAspectRatio="xMidYMid meet">
            <rect width="810" height="540" fill="#FCDD09"/>
            <rect y="0" width="810" height="60" fill="#DA121A"/>
            <rect y="120" width="810" height="60" fill="#DA121A"/>
            <rect y="240" width="810" height="60" fill="#DA121A"/>
            <rect y="360" width="810" height="60" fill="#DA121A"/>
            <rect y="480" width="810" height="60" fill="#DA121A"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Formulário de login -->
    <div class="login-box">
      <!-- INDICADOR FACE ID -->
      <div v-if="loadingBio" class="bio-loading">
        <div class="bio-icon">
          <Fingerprint :size="48" />
        </div>
        <p>Aguardando Face ID...</p>
      </div>

      <h2>{{ t('quemEstaProduzindo') }}</h2>

      <!-- Botão Face ID (se disponível) -->
      <button 
        v-if="webauthnDisponivel && temBiometria"
        @click="loginComBiometria"
        class="btn-biometria"
        :disabled="loadingBio"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
          <path d="M12 8v4l2 2"/>
        </svg>
        {{ loadingBio ? 'Verificando...' : 'Entrar com Face ID' }}
      </button>

      <div v-if="webauthnDisponivel && temBiometria" class="divider">
        <span>ou use a matrícula</span>
      </div>

      <!-- Input de matrícula (escondido enquanto tenta Face ID) -->
      <div v-if="!loadingBio" class="input-group">
        <label>{{ t('digiteMatricula') }}</label>
        <input 
          v-model="matricula" 
          type="text" 
          inputmode="numeric"
          pattern="[0-9]*"
          maxlength="6"
          :placeholder="t('exMatricula')"
          @keyup.enter="fazerLogin"
        >
      </div>



      <!-- Botão entrar -->
      <button 
        @click="fazerLogin" 
        class="btn-primary"
        :disabled="!matricula || loading"
      >
        {{ loading ? '...' : t('entrar') }}
      </button>

      <!-- Erro -->
      <div v-if="erro" class="erro">
        {{ erro }}
      </div>

      <!-- Links -->
      <div class="links">
        <router-link to="/cadastro">{{ t('primeiroAcesso') }}</router-link>
      </div>

    <!-- Modal Dispositivo Bloqueado -->
    <div v-if="dispositivoBloqueado" class="modal">
      <div class="modal-content device-modal">
        <div class="dm-header">
          <div class="dm-icon-wrap">
            <DeviceIcon :tipo="dispositivoPermitido?.tipo || 'unknown'" :size="56" :soldando="false" />
          </div>
          <h2>Você já está conectado em:</h2>
        </div>

        <div class="device-card permitted">
          <div class="dc-head">
            <span class="dc-name">{{ dispositivoPermitido?.nomeAmigavel || 'Dispositivo' }}</span>
            <span class="dc-badge on">CONECTADO</span>
          </div>
          <div class="dc-grid">
            <div class="dc-row"><span class="dc-label">Tipo</span><span class="dc-val">{{ dispositivoPermitido?.tipo || '—' }}</span></div>
            <div class="dc-row"><span class="dc-label">IP</span><span class="dc-val mono">{{ dispositivoPermitido?.ip || '—' }}</span></div>
            <div class="dc-row" v-if="dispositivoPermitido?.bateria"><span class="dc-label">Bateria</span><span class="dc-val">{{ dispositivoPermitido.bateria.nivel }}% {{ dispositivoPermitido.bateria.carregando ? '<Zap :size="14" />' : '<Battery :size="14" />' }}</span></div>
            <div class="dc-row"><span class="dc-label">Tela</span><span class="dc-val">{{ dispositivoPermitido?.screenWidth || '?' }}×{{ dispositivoPermitido?.screenHeight || '?' }}</span></div>
            <div class="dc-row"><span class="dc-label">Desde</span><span class="dc-val">{{ formatarData(dispositivoPermitido?.autorizadoEm) }}</span></div>
            <div class="dc-row"><span class="dc-label">Último acesso</span><span class="dc-val">{{ formatarData(dispositivoPermitido?.ultimoAcesso) }}</span></div>
          </div>
        </div>

        <div class="dm-divider"><span>seu aparelho agora</span></div>

        <div class="device-card current">
          <div class="dc-head">
            <span class="dc-name">{{ infoDispositivo?.nomeAmigavel || 'Este dispositivo' }}</span>
            <span class="dc-badge wait">AGUARDANDO</span>
          </div>
          <div class="dc-grid">
            <div class="dc-row"><span class="dc-label">IP</span><span class="dc-val mono">{{ infoDispositivo?.ip || '—' }}</span></div>
            <div class="dc-row" v-if="infoDispositivo?.bateria"><span class="dc-label">Bateria</span><span class="dc-val">{{ infoDispositivo.bateria.nivel }}% {{ infoDispositivo.bateria.carregando ? '<Zap :size="14" />' : '<Battery :size="14" />' }}</span></div>
          </div>
        </div>

        <div v-if="!solicitacaoEnviada" class="modal-actions">
          <button @click="solicitarPermissao" class="btn-primary btn-interactive"><RefreshCw :size="16" />  Pedir permissão pra trocar</button>
          <button @click="cancelarSolicitacao" class="btn-secondary">Cancelar</button>
        </div>

        <div v-else class="solicitacao-enviada">
          <p><Check :size="16" />  Solicitação enviada pro Abner!</p>
          <p class="small">Assim que ele aprovar, você entra por este aparelho.</p>
          <button @click="cancelarSolicitacao" class="btn-secondary">Entendi</button>
        </div>
      </div>
    </div>
  </div>
    <!-- TELA AGUARDANDO PERMISSÃO -->
    <div v-if="aguardandoPermissao" class="aguardando-overlay">
      <div class="aguardando-card">
        <Clock :size="48" class="aguardando-icon" />
        <h2>Aguardando permissão</h2>
        <p class="aguardando-saudacao">Olá, <strong>{{ usuarioPendente.nome }}</strong>!</p>
        <p class="aguardando-texto">Seu cadastro foi criado e está aguardando aprovação do administrador.</p>
        <div class="aguardando-info">
          <span>Matrícula: <strong>{{ usuarioPendente.matricula }}</strong></span>
          <span>Função: <strong>{{ usuarioPendente.role }}</strong></span>
        </div>
        <p class="aguardando-aviso">Você receberá uma notificação quando for aprovado.</p>
        <button @click="aguardandoPermissao = false" class="btn-primary aguardando-btn">
          Voltar pro login
        </button>
      </div>
    </div>

    <!-- TOAST -->
    <div v-if="toast.mostrar" class="toast">
      {{ toast.mensagem }}
    </div>
      <!-- MODAL BIOMETRIA (decreto: Face ID como senha) -->
    <div v-if="mostrarModalBio" class="modal-bio-overlay">
      <div class="modal-bio">
        <Fingerprint :size="48" class="modal-bio-icon" />
        <h3>Entrar com biometria?</h3>
        <p>Ative Face ID ou digital para usar como senha nos próximos acessos. Mais rápido e seguro.</p>
        <div class="modal-bio-acoes">
          <button @click="habilitarBiometriaAgora" class="modal-bio-btn primary">Habilitar agora</button>
          <button @click="pularBiometria(false)" class="modal-bio-btn secondary">Agora não</button>
          <button @click="pularBiometria(true)" class="modal-bio-btn link">Não perguntar novamente</button>
        </div>
      </div>
    </div>
</div>

</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useTurnosStore } from '../stores/turnos'
import FanucLogo from '../components/FanucLogo.vue'
import { useDispositivosStore } from '../stores/dispositivos'
import DeviceIcon from '../components/DeviceIcon.vue'
import { Battery, Check, RefreshCw, Zap, Fingerprint, Clock } from 'lucide-vue-next'
import { autenticarBiometria, registrarBiometria } from '../lib/webauthn'
import { supabase } from '../lib/supabase'

const router = useRouter()
const auth = useAuthStore()
const turnos = useTurnosStore()
const dispositivos = useDispositivosStore()

const matricula = ref('')
const erro = ref('')
const aguardandoPermissao = ref(false)
const usuarioPendente = ref({})
const loading = ref(false)
const verificandoDispositivo = ref(false)
const dispositivoBloqueado = ref(false)
const dispositivoPermitido = ref(null)
const infoDispositivo = ref(null)
const solicitacaoEnviada = ref(false)
const currentLang = ref(localStorage.getItem('tasukete_lang') || 'pt')

// Traduções
const i18n = {
  pt: {
    quemEstaProduzindo: 'Quem está produzindo hoje?',
    digiteMatricula: 'Digite sua matrícula',
    exMatricula: 'Ex: 0801',
    entrar: 'ENTRAR',
    primeiroAcesso: 'Primeiro acesso? Criar conta',
    erroMatricula: 'Matrícula não encontrada',
    erroDesativado: 'Usuário desativado'
  },
  es: {
    quemEstaProduzindo: '¿Quién está produciendo hoy?',
    digiteMatricula: 'Ingrese su matrícula',
    exMatricula: 'Ej: 0801',
    entrar: 'ENTRAR',
    primeiroAcesso: '¿Primer acceso? Crear cuenta',
    erroMatricula: 'Matrícula no encontrada',
    erroDesativado: 'Usuario desactivado'
  },
  ca: {
    quemEstaProduzindo: 'Qui està produint avui?',
    digiteMatricula: 'Introduïu la vostra matrícula',
    exMatricula: 'Ex: 0801',
    entrar: 'ENTRAR',
    primeiroAcesso: 'Primer accés? Crear compte',
    erroMatricula: 'Matrícula no trobada',
    erroDesativado: 'Usuari desactivat'
  }
}

const t = (key) => i18n[currentLang.value][key] || i18n.pt[key]

const setLang = (lang) => {
  currentLang.value = lang
  localStorage.setItem('tasukete_lang', lang)
}

const entrar = async (user) => {
  try {
    await turnos.inicializarTurno(user.id)
  } catch(e) {
    console.error('Erro ao inicializar turno:', e)
  }
  if (user.role === 'owner' || user.role === 'admin') {
    router.push('/workspace')
  } else {
    router.push('/producao')
  }
}

const formatarData = (ts) => {
  if (!ts) return '—'
  const d = new Date(ts)
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})
}

// Erro claro com linguagem natural - nunca falhar silencioso
const traduzirErro = (e) => {
  const msg = (e && e.message) ? String(e.message) : ''
  if (/not found|não encontrada|no rows/i.test(msg)) return 'Matrícula não encontrada. Confere o número e tenta de novo.'
  if (/desativad/i.test(msg)) return 'Esse usuário tá desativado. Chama o Abner pra reativar.'
  if (/indexeddb|database|QuotaExceeded/i.test(msg)) return 'Erro no banco local do navegador. Recarrega a página. Se não resolver: configurações do site > limpar dados.'
  if (/network|failed to fetch|timeout|conex/i.test(msg)) return 'Sem conexão com a internet. Verifica o WiFi/dados móveis.'
  if (/VersionError|version/i.test(msg)) return 'Banco de dados desatualizado. Recarrega a página com Ctrl+Shift+R.'
  if (/denied|permiss/i.test(msg)) return 'Permissão negada. Libera o acesso nas configurações do navegador.'
  return 'Algo deu errado: ' + msg.slice(0, 80)
}

console.log('BUILD_VERSION: 2026-12-21-2009')

const fazerLogin = async () => {
  if (!matricula.value) return

  loading.value = true
  erro.value = ''
  verificandoDispositivo.value = true

  try {
    // 1) Validar matrícula
    const user = await auth.login(matricula.value)
    console.log('[LOGIN] auth.login OK, usuário:', user?.nome)

    // 1.5) Verificar se usuário está pendente
    if (user.status === 'pendente') {
      console.log('[LOGIN] Usuário pendente:', user.nome)
      usuarioPendente.value = {
        nome: user.nome,
        matricula: user.matricula,
        role: user.role
      }
      aguardandoPermissao.value = true
      loading.value = false
      return
    }

    // 2) Coletar info do dispositivo
    console.log('[LOGIN] Coletando info do dispositivo...')

    // Log pro Supabase
    try {
      const { supabase } = await import('../lib/supabase')
      await supabase.from('logs_atividade').insert({
        id: 'log_' + Date.now() + '_pre_disp',
        user_id: user.id,
        user_nome: user.nome,
        acao: 'login_pre_disp',
        detalhe: 'Chamando coletarInfoDispositivo',
        categoria: 'sistema',
        ts: Date.now(),
        dia: new Date().toISOString().slice(0, 10)
      })
    } catch(e) {}

    const info = await dispositivos.coletarInfoDispositivo()
    console.log('[LOGIN] Info coletada:', info)
    infoDispositivo.value = info

    // 3) OWNER entra livre (bootstrap - senao ninguem aprova ninguem)
    if (user.role === 'owner') {
      console.log('[LOGIN] Owner detectado, verificando autorização...')
      const r = await dispositivos.verificarAutorizacao(user.id, info.fingerprint)
      console.log('[LOGIN] Resultado verificarAutorizacao:', r)
      if (!r.autorizado) {
        await dispositivos.autorizarDispositivo(user.id, info, 'Owner (auto)')
      }
      await dispositivos.registrarAcesso(resultado?.dispositivo?.id || resultado2?.dispositivo?.id || info.deviceId || '')
      await decidirEntrada(user)
      return
    }

    // 4) Elias/operarios: dispositivo TEM que estar autorizado
    let resultado = await dispositivos.verificarAutorizacao(user.id, info.fingerprint)
    if (!resultado.autorizado && resultado.motivo === 'primeiro_acesso') {
      // compat: dispositivos antigos salvos pela matricula
      const r2 = await dispositivos.verificarAutorizacao(String(user.matricula), info.fingerprint)
      if (r2.autorizado) resultado = r2
    }

    if (!resultado.autorizado) {
      // PRIMEIRO ACESSO ou DISPOSITIVO NOVO: pede confirmacao pro Owner
      dispositivoPermitido.value = resultado.dispositivoAtual || null
      await dispositivos.solicitarAutorizacao(user.id, user.nome, info)
      dispositivoBloqueado.value = true
      solicitacaoEnviada.value = true
      auth.logout()
      loading.value = false
      verificandoDispositivo.value = false
      return
    }

    // 5) Dispositivo aprovado: registra e decide entrada (biometria como senha)
    await dispositivos.registrarAcesso(resultado?.dispositivo?.id || resultado2?.dispositivo?.id || info.deviceId || '')
    await decidirEntrada(user)
  } catch (e) {
    console.error('[LOGIN ERRO]', e)
    erro.value = traduzirErro(e)
  } finally {
    loading.value = false
    verificandoDispositivo.value = false
  }
}

const solicitarPermissao = async () => {
  if (!infoDispositivo.value) return
  await dispositivos.solicitarAutorizacao(
    matricula.value,
    'Usuário',
    infoDispositivo.value
  )
  solicitacaoEnviada.value = true
}

const cancelarSolicitacao = () => {
  dispositivoBloqueado.value = false
  solicitacaoEnviada.value = false
}

// ===== FACE ID / WEBAUTHN (declarações que faltavam — template usava mas script não tinha) =====
const loadingBio = ref(false)
const webauthnDisponivel = ref(false)
const temBiometria = ref(localStorage.getItem('tasukete_webauthn_cred') !== null)
const mostrarModalBio = ref(false)
const usuarioLogado = ref(null)
const toast = ref({ mostrar: false, mensagem: '', tipo: '' })

const mostrarToast = (msg, tipo = 'ok') => {
  toast.value = { mostrar: true, mensagem: msg, tipo }
  setTimeout(() => { toast.value.mostrar = false }, 3000)
}

const verificarWebAuthn = async () => {
  try {
    if (window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) {
      webauthnDisponivel.value = true
    }
  } catch (e) {
    webauthnDisponivel.value = false
  }
}

const loginComBiometria = async () => {
  // FACE ID COMO SENHA: biometria validada = senha correta → entra
  loadingBio.value = true
  try {
    await autenticarBiometria()
    await finalizarEntrada()
  } catch (e) {
    mostrarToast('Face ID não reconhecido. Tente novamente.', 'erro')
  } finally {
    loadingBio.value = false
  }
}

const finalizarEntrada = async () => {
  if (!usuarioLogado.value) return
  await entrar(usuarioLogado.value)
}

// ===== DECRETO: FACE ID COMO SENHA =====
// Matrícula primeiro → biometria como senha depois
const decidirEntrada = async (user) => {
  usuarioLogado.value = user

  // Já tem biometria registrada → Face ID é a senha
  if (temBiometria.value) {
    await loginComBiometria()
    return
  }

  // Não tem biometria: respeita "não perguntar novamente"
  if (localStorage.getItem('tasukete_skip_bio') === '1') {
    await finalizarEntrada()
    return
  }

  // Primeira vez (ou reabilitado nas configs) → modal "Habilitar?"
  loading.value = false
  mostrarModalBio.value = true
}

const habilitarBiometriaAgora = async () => {
  if (!usuarioLogado.value) return
  try {
    await registrarBiometria(
      usuarioLogado.value.id,
      String(usuarioLogado.value.matricula),
      usuarioLogado.value.nome
    )
    temBiometria.value = true
    localStorage.removeItem('tasukete_skip_bio')
    mostrarModalBio.value = false
    mostrarToast('Biometria ativada!')
    await finalizarEntrada()
  } catch (e) {
    mostrarToast('Dispositivo não suportou a ativação. Entrando sem biometria.', 'erro')
    mostrarModalBio.value = false
    await finalizarEntrada()
  }
}

const pularBiometria = async (lembrar) => {
  if (lembrar) localStorage.setItem('tasukete_skip_bio', '1')
  mostrarModalBio.value = false
  await finalizarEntrada()
}

onMounted(async () => {
  await auth.criarUsuarioPadrao()

  // Verificar sessão existente
  if (await auth.checkSession()) {
    if (auth.isAdmin) {
      router.push('/workspace')
    } else {
      router.push('/producao')
    }
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 48px;
  height: 48px;
  background: #e87722;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 24px;
}

.brand h1 {
  font-size: 22px;
  color: #1c2330;
}

.brand p {
  font-size: 12px;
  color: #67707e;
}

.lang-selector {
  display: flex;
  gap: 6px;
}

.lang-btn {
  padding: 6px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lang-btn svg {
  display: block;
  border-radius: 2px;
}

.lang-btn.active {
  border-color: #e87722;
  color: #e87722;
}

.login-box {
  max-width: 400px;
  margin: 0 auto;
  background: white;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.login-box h2 {
  font-size: 20px;
  margin-bottom: 20px;
  text-align: center;
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  font-size: 12px;
  color: #67707e;
  margin-bottom: 6px;
  text-transform: uppercase;
}

.input-group input {
  width: 100%;
  padding: 16px;
  font-size: 24px;
  text-align: center;
  letter-spacing: 4px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
}

.btn-primary {
  width: 100%;
  padding: 16px;
  background: #e87722;
  color: white;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.erro {
  margin-top: 16px;
  padding: 12px;
  background: #fee2e2;
  color: #dc2626;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
}

.links {
  margin-top: 20px;
  text-align: center;
}

.links a {
  color: #e87722;
  text-decoration: none;
  font-size: 14px;
}

/* ===== MODAL DISPOSITIVO ORGANIZADO ===== */
.device-modal { max-width: 420px; }
.dm-header { text-align: center; margin-bottom: 14px; }
.dm-icon-wrap {
  width: 76px; height: 76px; margin: 0 auto 10px;
  background: linear-gradient(145deg, #fbbf24, #d97706);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 14px rgba(217, 119, 6, 0.35);
  animation: dm-float 3s ease-in-out infinite;
}
@keyframes dm-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
.dm-header h2 { font-size: 19px; color: var(--txt); margin: 0; }

.device-card {
  border-radius: 14px; padding: 14px 16px; margin-bottom: 10px;
  text-align: left;
  border: 1px solid var(--border);
  background: var(--card);
}
.device-card.permitted { border-left: 4px solid #16a34a; }
.device-card.current { border-left: 4px solid #f59e0b; background: var(--card); opacity: 0.95; }

.dc-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px; }
.dc-name { font-weight: bold; font-size: 15px; color: var(--txt); }
.dc-badge { font-size: 10px; font-weight: bold; padding: 3px 8px; border-radius: 10px; letter-spacing: 0.5px; white-space: nowrap; }
.dc-badge.on { background: #dcfce7; color: #166534; }
.dc-badge.wait { background: #fef3c7; color: #92400e; }

.dc-grid { display: flex; flex-direction: column; gap: 6px; }
.dc-row { display: flex; justify-content: space-between; font-size: 13px; gap: 12px; }
.dc-label { color: var(--mut); }
.dc-val { color: var(--txt); font-weight: 600; text-align: right; word-break: break-all; }
.dc-val.mono { font-family: monospace; font-size: 12px; }

.dm-divider { display: flex; align-items: center; gap: 10px; margin: 14px 0 10px; color: var(--mut); font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
.dm-divider::before, .dm-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

.modal-actions { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
.btn-secondary { width: 100%; padding: 13px; background: var(--border); color: var(--txt); border-radius: 10px; font-weight: bold; }
.solicitacao-enviada { text-align: center; margin-top: 14px; }
.solicitacao-enviada p:first-child { color: #16a34a; font-weight: bold; font-size: 16px; margin-bottom: 6px; }
.solicitacao-enviada .small { color: var(--mut); font-size: 13px; margin-bottom: 12px; }

/* modal base (se nao existir mais) */
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 18px; z-index: 1000; }
.modal-content { background: var(--card); border-radius: 18px; padding: 22px; width: 100%; max-height: 90vh; overflow-y: auto; animation: dm-pop 0.25s ease-out; }
@keyframes dm-pop { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }


/* BOTÃO BIOMETRIA */
.btn-biometria {
  width: 100%;
  padding: 16px;
  margin-bottom: 16px;
  border-radius: 12px;
  border: 2px solid var(--orange);
  background: var(--orange);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
}

.btn-biometria:hover:not(:disabled) {
  background: #e55a2b;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.btn-biometria:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
  color: var(--mut);
  font-size: 13px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

/* PROMPT BIOMETRIA */
.prompt-biometria {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--card);
  border-radius: 20px 20px 0 0;
  padding: 24px;
  z-index: 200;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.15);
  animation: slideUp 0.3s ease;
}

.prompt-biometria h3 {
  margin: 0 0 8px;
  font-size: 18px;
}

.prompt-biometria p {
  margin: 0 0 20px;
  color: var(--mut);
  font-size: 14px;
}

.prompt-actions {
  display: flex;
  gap: 12px;
}

.prompt-actions button {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.btn-ativar {
  background: var(--orange);
  color: white;
}

.btn-depois {
  background: var(--bg);
  color: var(--txt);
  border: 1px solid var(--border) !important;
}


/* FACE ID INDICADOR */
.bio-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  margin-bottom: 20px;
}

.bio-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 107, 53, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--orange);
  margin-bottom: 16px;
  animation: bioPulse 1.5s ease-in-out infinite;
}

.bio-loading p {
  font-size: 15px;
  color: var(--mut);
  margin: 0;
}

@keyframes bioPulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
}


/* AGUARDANDO PERMISSÃO */
.aguardando-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.aguardando-card {
  background: var(--card);
  border-radius: 20px;
  padding: 32px 24px;
  max-width: 400px;
  width: 100%;
  text-align: center;
  animation: slideUp 0.3s ease;
}

.aguardando-icon {
  color: var(--yellow);
  margin-bottom: 16px;
}

.aguardando-card h2 {
  margin: 0 0 12px;
  font-size: 22px;
}

.aguardando-saudacao {
  font-size: 16px;
  color: var(--txt);
  margin: 8px 0;
}

.aguardando-texto {
  color: var(--mut);
  margin: 8px 0 16px;
}

.aguardando-info {
  background: var(--bg);
  padding: 12px;
  border-radius: 10px;
  margin: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.aguardando-info span {
  font-size: 14px;
  color: var(--mut);
}

.aguardando-info strong {
  color: var(--txt);
}

.aguardando-aviso {
  font-size: 13px;
  color: var(--mut);
  font-style: italic;
  margin: 16px 0 20px;
}

.aguardando-btn {
  width: 100%;
  padding: 14px;
  font-size: 16px;
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}


/* MODAL BIOMETRIA */
.modal-bio-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 400;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
.modal-bio {
  background: var(--card, #fff);
  border-radius: 20px;
  padding: 28px 24px;
  max-width: 380px;
  width: 100%;
  text-align: center;
}
.modal-bio-icon {
  color: #ff6b35;
  margin-bottom: 14px;
}
.modal-bio h3 {
  margin: 0 0 10px;
  font-size: 19px;
}
.modal-bio p {
  margin: 0 0 20px;
  color: var(--mut, #6b7280);
  font-size: 14px;
  line-height: 1.5;
}
.modal-bio-acoes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.modal-bio-btn {
  padding: 14px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
}
.modal-bio-btn.primary {
  background: #ff6b35;
  color: #fff;
}
.modal-bio-btn.secondary {
  background: transparent;
  border: 1px solid var(--border, #e5e7eb);
  color: var(--txt, #1a1a2e);
}
.modal-bio-btn.link {
  background: none;
  color: var(--mut, #6b7280);
  font-size: 13px;
  font-weight: 500;
  padding: 8px;
}

</style>

<!-- Force rebuild: 1797854947 -->
