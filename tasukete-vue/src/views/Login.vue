<template>
  <div class="login-container">
    <!-- Header com seletor de idiomas -->
    <div class="header">
      <div class="brand">
        <FanucLogo :size="52" />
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
      <h2>{{ t('quemEstaProduzindo') }}</h2>

      <!-- Input de matrícula -->
      <div class="input-group">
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
        <router-link to="/primeiro-acesso">{{ t('primeiroAcesso') }}</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useTurnosStore } from '../stores/turnos'
import { useDispositivosStore } from '../stores/dispositivos'
import DeviceIcon from '../components/DeviceIcon.vue'

const router = useRouter()
const auth = useAuthStore()
const turnos = useTurnosStore()
const dispositivos = useDispositivosStore()

const matricula = ref('')
const erro = ref('')
const loading = ref(false)
const verificandoDispositivo = ref(false)
const dispositivoBloqueado = ref(false)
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

const fazerLogin = async () => {
  if (!matricula.value) return

  loading.value = true
  erro.value = ''
  verificandoDispositivo.value = true

  try {
    // 1) Validar numero (ID + senha juntos)
    const user = await auth.login(matricula.value)

    // 2) Coletar info do dispositivo
    const info = await dispositivos.coletarInfoDispositivo()
    infoDispositivo.value = info

    // 3) OWNER entra livre (bootstrap - senao ninguem aprova ninguem)
    if (user.role === 'owner') {
      const r = await dispositivos.verificarAutorizacao(user.id)
      if (!r.autorizado) {
        await dispositivos.autorizarDispositivo(user.id, info, 'Owner (auto)')
      }
      await dispositivos.registrarAcesso(info.deviceId)
      await entrar(user)
      return
    }

    // 4) Elias/operarios: dispositivo TEM que estar autorizado
    let resultado = await dispositivos.verificarAutorizacao(user.id)
    if (!resultado.autorizado && resultado.motivo === 'primeiro_acesso') {
      // compat: dispositivos antigos salvos pela matricula
      const r2 = await dispositivos.verificarAutorizacao(String(user.matricula))
      if (r2.autorizado) resultado = r2
    }

    if (!resultado.autorizado) {
      // PRIMEIRO ACESSO ou DISPOSITIVO NOVO: pede confirmacao pro Owner
      await dispositivos.solicitarAutorizacao(user.id, user.nome, info)
      dispositivoBloqueado.value = true
      solicitacaoEnviada.value = true
      auth.logout()
      loading.value = false
      verificandoDispositivo.value = false
      return
    }

    // 5) Dispositivo aprovado: registra e entra
    await dispositivos.registrarAcesso(info.deviceId)
    await entrar(user)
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
</style>
