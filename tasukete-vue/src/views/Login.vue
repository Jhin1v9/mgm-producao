<template>
  <div class="login-container">
    <!-- Header com seletor de idiomas -->
    <div class="header">
      <div class="brand">
        <div class="logo">T</div>
        <div>
          <h1>Tasukete Robots</h1>
          <p>Gestão de Produção — Solda Robotizada FANUC</p>
        </div>
      </div>

      <!-- Seletor de idiomas -->
      <div class="lang-selector">
        <button 
          v-for="lang in ['pt', 'es', 'ca']" 
          :key="lang"
          @click="setLang(lang)"
          :class="{ active: currentLang === lang }"
          class="lang-btn"
        >
          {{ lang.toUpperCase() }}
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

const fazerLogin = async () => {
  if (!matricula.value) return

  loading.value = true
  erro.value = ''
  verificandoDispositivo.value = true

  try {
    // Coletar info do dispositivo
    const info = await dispositivos.coletarInfoDispositivo()
    infoDispositivo.value = info

    // Verificar se dispositivo está autorizado
    const resultado = await dispositivos.verificarAutorizacao(matricula.value)

    if (!resultado.autorizado) {
      if (resultado.motivo === 'outro_dispositivo') {
        // Já tem outro dispositivo autorizado
        dispositivoBloqueado.value = true
        loading.value = false
        verificandoDispositivo.value = false
        return
      } else if (resultado.motivo === 'primeiro_acesso') {
        // Primeiro acesso - autorizar automaticamente
        await dispositivos.autorizarDispositivo(
          matricula.value,
          info,
          'Sistema (primeiro acesso)'
        )
      }
    }

    // Registrar acesso
    await dispositivos.registrarAcesso(info.deviceId)

    // Fazer login
    const user = await auth.login(matricula.value)

    // Inicializar turno
    try {
      await turnos.inicializarTurno(user.id)
    } catch(e) {
      console.error('Erro ao inicializar turno:', e)
    }

    // Redirecionar baseado no role
    if (user.role === 'owner' || user.role === 'admin') {
      router.push('/workspace')
    } else {
      router.push('/producao')
    }
  } catch (e) {
    erro.value = e.message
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
  padding: 8px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 12px;
  font-weight: bold;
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
