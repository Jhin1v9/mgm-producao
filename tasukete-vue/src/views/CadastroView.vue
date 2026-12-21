<template>
  <div class="cadastro-app">
    <!-- HEADER -->
    <header class="cad-header">
      <FanucLogo :size="64" animado :soldando="true" />
      <h1>Criar Conta</h1>
      <p>Faça parte da equipe Tasukete</p>
    </header>

    <!-- PROGRESS -->
    <div class="cad-progress">
      <div class="cad-dot" :class="{ active: passo >= 0, done: passo > 0 }"></div>
      <div class="cad-line" :class="{ done: passo > 0 }"></div>
      <div class="cad-dot" :class="{ active: passo >= 1, done: passo > 1 }"></div>
      <div class="cad-line" :class="{ done: passo > 1 }"></div>
      <div class="cad-dot" :class="{ active: passo >= 2, done: passo > 2 }"></div>
      <div class="cad-line" :class="{ done: passo > 2 }"></div>
      <div class="cad-dot" :class="{ active: passo >= 3 }"></div>
    </div>

    <!-- PASSO 0: DADOS PESSOAIS -->
    <div v-if="passo === 0" class="cad-passo">
      <h2>Seus dados</h2>
      <div class="cad-field" :class="{ 'has-error': erros.nome }">
        <label>Nome completo</label>
        <input v-model="form.nome" type="text" placeholder="Ex: João Silva" @blur="validarCampo('nome')">
        <span v-if="erros.nome" class="campo-erro">{{ erros.nome }}</span>
      </div>
      <div class="cad-field" :class="{ 'has-error': erros.telefone }">
        <label>Telefone / WhatsApp</label>
        <input v-model="form.telefone" type="tel" placeholder="Ex: +34 600 000 000" @blur="validarCampo('telefone')">
        <span v-if="erros.telefone" class="campo-erro">{{ erros.telefone }}</span>
      </div>
      <div class="cad-field" :class="{ 'has-error': erros.matricula }">
        <label>Matrícula desejada</label>
        <input v-model="form.matricula" type="text" placeholder="Ex: 0802" maxlength="4" @blur="validarCampo('matricula')" inputmode="numeric" pattern="[0-9]*">
        <span v-if="erros.matricula" class="campo-erro">{{ erros.matricula }}</span>
        <span v-else class="cad-hint">4 dígitos — será seu login</span>
      </div>
      <button @click="proximoPasso" class="cad-btn-primary" :disabled="!validarPasso0">
        Próximo
      </button>
    </div>

    <!-- PASSO 1: FUNÇÃO -->
    <div v-if="passo === 1" class="cad-passo">
      <h2>Sua função</h2>
      <div class="cad-opcoes">
        <button @click="form.role = 'operario'" :class="{ selected: form.role === 'operario' }" class="cad-opcao">
          <Users :size="32" />
          <strong>Operário</strong>
          <span>Registra produção no chão de fábrica</span>
        </button>
        <button @click="form.role = 'admin'" :class="{ selected: form.role === 'admin' }" class="cad-opcao">
          <Shield :size="32" />
          <strong>Admin</strong>
          <span>Gerencia equipe e dispositivos</span>
        </button>
      </div>
      <div class="cad-acoes">
        <button @click="passo--" class="cad-btn-secondary">Voltar</button>
        <button @click="proximoPasso" class="cad-btn-primary">Próximo</button>
      </div>
    </div>

    <!-- PASSO 2: DISPOSITIVO -->
    <div v-if="passo === 2" class="cad-passo">
      <h2>Seu dispositivo</h2>
      <p class="cad-desc">Vamos identificar este dispositivo. O admin precisa aprovar antes do primeiro acesso.</p>

      <div class="cad-device-info">
        <Smartphone :size="48" />
        <div>
          <strong>{{ deviceInfo.hardware }}</strong>
          <span>IP: {{ deviceInfo.ip }}</span>
          <span>ID: {{ deviceInfo.fingerprint?.slice(0, 16) }}...</span>
        </div>
      </div>

      <div class="cad-field">
        <label>Apelido do dispositivo (opcional)</label>
        <input v-model="form.deviceNome" type="text" placeholder="Ex: Meu iPhone">
      </div>

      <div class="cad-acoes">
        <button @click="passo--" class="cad-btn-secondary">Voltar</button>
        <button @click="proximoPasso" class="cad-btn-primary">Próximo</button>
      </div>
    </div>

    <!-- PASSO 3: CONFIRMAÇÃO (SUCESSO OU ERRO) -->
    <div v-if="passo === 3 && !erroEnvio" class="cad-passo">
      <div class="cad-sucesso">
        <CheckCircle :size="64" class="cad-check" />
        <h2>Solicitação enviada!</h2>
        <p>Seu cadastro foi criado e está aguardando aprovação do administrador.</p>

        <div class="cad-resumo">
          <div class="cad-resumo-item">
            <span>Nome</span>
            <strong>{{ form.nome }}</strong>
          </div>
          <div class="cad-resumo-item">
            <span>Matrícula</span>
            <strong>{{ form.matricula }}</strong>
          </div>
          <div class="cad-resumo-item">
            <span>Função</span>
            <strong>{{ form.role === 'operario' ? 'Operário' : 'Admin' }}</strong>
          </div>
          <div class="cad-resumo-item">
            <span>Status</span>
            <strong class="cad-status-pendente">Aguardando aprovação</strong>
          </div>
        </div>

        <p class="cad-aviso">
          Você receberá uma notificação quando o admin aprovar seu acesso.
        </p>

        <button @click="voltarLogin" class="cad-btn-primary">Voltar pro login</button>
      </div>
    </div>

    <!-- TELA DE ERRO -->
    <div v-if="erroEnvio" class="cad-erro-overlay">
      <div class="cad-erro-modal">
        <XCircle :size="64" class="cad-erro-icon" />
        <h2>Não foi possível enviar</h2>
        <p class="cad-erro-msg">{{ mensagemErro }}</p>

        <div class="cad-erro-acoes">
          <button @click="alterarDados" class="cad-btn-secondary">
            Alterar dados
          </button>
          <button @click="tentarNovamente" class="cad-btn-primary">
            Tentar novamente
          </button>
        </div>
      </div>
    </div>

    <!-- TOAST -->
    <div v-if="toast.mostrar" class="cad-toast" :class="toast.tipo">
      {{ toast.mensagem }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { Users, Shield, Smartphone, CheckCircle, XCircle } from 'lucide-vue-next'
import FanucLogo from '../components/FanucLogo.vue'

const router = useRouter()

const passo = ref(0)
const erroEnvio = ref(false)
const mensagemErro = ref('')
const form = ref({
  nome: '',
  telefone: '',
  matricula: '',
  role: 'operario',
  deviceNome: ''
})

const deviceInfo = ref({
  fingerprint: '',
  ip: '',
  hardware: ''
})

const toast = ref({ mostrar: false, mensagem: '', tipo: '' })

const validarPasso0 = computed(() => {
  return form.value.nome.length >= 3 && 
         form.value.telefone.length >= 8 && 
         form.value.matricula.length === 4
})

const mostrarToast = (msg, tipo = 'sucesso') => {
  toast.value = { mostrar: true, mensagem: msg, tipo }
  setTimeout(() => { toast.value.mostrar = false }, 3000)
}

const gerarFingerprint = async () => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.textBaseline = 'top'
  ctx.font = '14px Arial'
  ctx.fillText('tasukete', 2, 2)

  const data = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    canvas.toDataURL()
  ].join('|')

  let hash = 0
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return 'fp_' + Math.abs(hash).toString(36)
}

const getIP = async () => {
  try {
    const res = await fetch('https://api.ipify.org?format=json')
    const data = await res.json()
    return data.ip
  } catch {
    return 'unknown'
  }
}

const proximoPasso = () => {
  if (passo.value === 0 && !validarPasso0.value) {
    mostrarToast('Preencha todos os campos', 'erro')
    return
  }
  passo.value++
}

const voltarLogin = () => {
  router.push('/login')
}

// ===== VALIDAÇÃO =====
const erros = ref({})
const validarCampo = (campo) => {
  erros.value[campo] = ''

  if (campo === 'nome') {
    if (!form.value.nome || form.value.nome.trim().length < 3) {
      erros.value.nome = 'Digite seu nome completo (mínimo 3 letras)'
    }
  }

  if (campo === 'telefone') {
    const tel = form.value.telefone?.replace(/\D/g, '') || ''
    if (!tel || tel.length < 8) {
      erros.value.telefone = 'Digite um telefone válido com DDD'
    }
  }

  if (campo === 'matricula') {
    if (!form.value.matricula || form.value.matricula.length !== 4) {
      erros.value.matricula = 'A matrícula deve ter exatamente 4 números'
    } else if (!/^\d+$/.test(form.value.matricula)) {
      erros.value.matricula = 'A matrícula deve conter apenas números'
    }
  }

  return !erros.value[campo]
}

const validarTudo = () => {
  validarCampo('nome')
  validarCampo('telefone')
  validarCampo('matricula')
  return !erros.value.nome && !erros.value.telefone && !erros.value.matricula
}

// ===== ERROS HUMANIZADOS =====
const traduzirErro = (erro) => {
  const msg = erro?.message || erro?.toString() || ''

  // Erros do Supabase
  if (msg.includes('duplicate key') && msg.includes('matricula')) {
    return 'Esta matrícula já está em uso. Escolha outra ou fale com o administrador.'
  }
  if (msg.includes('duplicate key') && msg.includes('id')) {
    return 'Erro interno. Tente novamente em alguns segundos.'
  }
  if (msg.includes('invalid input syntax')) {
    return 'Dados inválidos. Verifique as informações e tente novamente.'
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Sem conexão com a internet. Verifique sua rede e tente novamente.'
  }
  if (msg.includes('timeout')) {
    return 'O servidor demorou para responder. Tente novamente.'
  }
  if (msg.includes('permission') || msg.includes('policy')) {
    return 'Você não tem permissão para esta ação. Fale com o administrador.'
  }
  if (msg.includes('violates')) {
    return 'Dados inválidos. Verifique as informações.'
  }

  // Erro genérico
  return 'Algo deu errado. Tente novamente ou fale com o administrador.'
}

const finalizarCadastro = async () => {
  // Valida tudo antes de enviar
  if (!validarTudo()) {
    mostrarToast('Verifique os campos destacados', 'erro')
    return
  }

  erroEnvio.value = false
  mensagemErro.value = ''

  try {
    // 1. Criar usuário
    const userId = crypto.randomUUID()
    const { error: userError } = await supabase.from('usuarios').insert({
      id: userId,
      nome: form.value.nome,
      telefone: form.value.telefone,
      matricula: form.value.matricula,
      role: form.value.role,
      status: 'pendente',
      criado_em: Date.now()
    })

    if (userError) {
      const msgAmigavel = traduzirErro(userError)
      mostrarToast(msgAmigavel, 'erro')
      return
    }

    // 2. Criar solicitação de dispositivo
    const dispId = crypto.randomUUID()
    const { error: dispError } = await supabase.from('dispositivos').insert({
      id: dispId,
      device_id: 'dev_' + Date.now(),
      user_id: userId,
      fingerprint: deviceInfo.value.fingerprint,
      ip: deviceInfo.value.ip,
      hardware: deviceInfo.value.hardware,
      nome: form.value.deviceNome || deviceInfo.value.hardware,
      status: 'pendente',
      criado_em: Date.now()
    })

    if (dispError) throw dispError

    // 3. Criar solicitação pro admin
    await supabase.from('solicitacoes_dispositivo').insert({
      id: crypto.randomUUID(),
      user_id: userId,
      tipo: 'novo',
      dispositivo_id: dispId,
      fingerprint: deviceInfo.value.fingerprint,
      ip: deviceInfo.value.ip,
      hardware: deviceInfo.value.hardware,
      mensagem: `Novo cadastro: ${form.value.nome} (${form.value.matricula})`,
      status: 'pendente',
      criado_em: Date.now()
    })

    passo.value = 3
  } catch (e) {
    const msgAmigavel = traduzirErro(e)
    mensagemErro.value = msgAmigavel
    erroEnvio.value = true
  }
}

const tentarNovamente = () => {
  erroEnvio.value = false
  mensagemErro.value = ''
  finalizarCadastro()
}

const alterarDados = () => {
  erroEnvio.value = false
  mensagemErro.value = ''
  passo.value = 0 // Volta pro passo 0 com dados preenchidos
}

// Quando chega no passo 3, finalizar cadastro
import { watch } from 'vue'
watch(passo, (novoPasso) => {
  if (novoPasso === 3) {
    finalizarCadastro()
  }
})

onMounted(async () => {
  deviceInfo.value.fingerprint = await gerarFingerprint()
  deviceInfo.value.ip = await getIP()
  deviceInfo.value.hardware = navigator.userAgent.split(')').pop()?.split('(')[0]?.trim() || 'Dispositivo'
})
</script>

<style scoped>
/* Variáveis CSS locais (o style.css global não é importado) */
:root {
  --bg: #f5f5f7;
  --card: #ffffff;
  --txt: #1a1a2e;
  --mut: #6b7280;
  --orange: #ff6b35;
  --green: #22c55e;
  --red: #ef4444;
  --blue: #4a9eff;
  --yellow: #eab308;
  --border: #e5e7eb;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #1a1a2e;
    --card: #252542;
    --txt: #f3f4f6;
    --mut: #9ca3af;
    --border: #374151;
  }
}
.cadastro-app {
  min-height: 100vh;
  background: var(--bg);
  padding: 24px;
  max-width: 480px;
  margin: 0 auto;
}

/* HEADER */
.cad-header {
  text-align: center;
  margin-bottom: 32px;
}

.cad-header h1 {
  margin: 16px 0 4px;
  font-size: 24px;
}

.cad-header p {
  margin: 0;
  color: var(--mut);
  font-size: 14px;
}

/* PROGRESS */
.cad-progress {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  margin-bottom: 32px;
}

.cad-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--border);
  transition: all 0.3s;
}

.cad-dot.active { background: var(--orange); }
.cad-dot.done { background: var(--green); }

.cad-line {
  width: 40px;
  height: 2px;
  background: var(--border);
}

.cad-line.done { background: var(--green); }

/* PASSO */
.cad-passo h2 {
  margin: 0 0 20px;
  font-size: 20px;
  text-align: center;
}

.cad-desc {
  text-align: center;
  color: var(--mut);
  font-size: 14px;
  margin-bottom: 20px;
}

/* FIELDS */
.cad-field {
  margin-bottom: 16px;
}

.cad-field label {
  display: block;
  font-size: 13px;
  color: var(--mut);
  margin-bottom: 6px;
  font-weight: 500;
}

.cad-field input {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 16px;
}

.cad-field input:focus {
  border-color: var(--orange);
  outline: none;
}

.cad-hint {
  display: block;
  font-size: 12px;
  color: var(--mut);
  margin-top: 4px;
}

/* BOTÕES */
.cad-btn-primary {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  border: none;
  background: var(--orange);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
}

.cad-btn-primary:disabled {
  opacity: 0.5;
}

.cad-btn-secondary {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 15px;
  cursor: pointer;
}

.cad-acoes {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.cad-acoes .cad-btn-primary {
  flex: 2;
  margin-top: 0;
}

/* OPÇÕES (PASSO 1) */
.cad-opcoes {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cad-opcao {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px;
  border-radius: 16px;
  border: 2px solid var(--border);
  background: var(--card);
  color: var(--txt);
  cursor: pointer;
  transition: all 0.2s;
}

.cad-opcao.selected {
  border-color: var(--orange);
  background: rgba(255, 107, 53, 0.1);
}

.cad-opcao strong {
  font-size: 16px;
}

.cad-opcao span {
  font-size: 13px;
  color: var(--mut);
  text-align: center;
}

/* DEVICE INFO */
.cad-device-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--card);
  border-radius: 12px;
  margin-bottom: 20px;
}

.cad-device-info > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cad-device-info strong {
  font-size: 14px;
}

.cad-device-info span {
  font-size: 12px;
  color: var(--mut);
  font-family: monospace;
}

/* SUCESSO */
.cad-sucesso {
  text-align: center;
}

.cad-check {
  color: var(--green);
  margin-bottom: 16px;
}

.cad-sucesso h2 {
  margin: 0 0 8px;
}

.cad-sucesso > p {
  color: var(--mut);
  margin-bottom: 24px;
}

.cad-resumo {
  background: var(--card);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  text-align: left;
}

.cad-resumo-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}

.cad-resumo-item:last-child {
  border-bottom: none;
}

.cad-resumo-item span {
  color: var(--mut);
  font-size: 13px;
}

.cad-status-pendente {
  color: var(--yellow);
}

.cad-aviso {
  font-size: 13px;
  color: var(--mut);
  margin-bottom: 20px;
}

/* TOAST */
.cad-toast {
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 28px;
  border-radius: 28px;
  font-size: 15px;
  font-weight: 600;
  color: white;
  z-index: 300;
}

.cad-toast.sucesso { background: var(--green); }
.cad-toast.erro { background: var(--red); }

/* ERROS DE VALIDAÇÃO */
.cad-field.has-error input {
  border-color: var(--red) !important;
  background: rgba(239, 68, 68, 0.05);
}

.campo-erro {
  display: block;
  font-size: 12px;
  color: var(--red);
  margin-top: 4px;
  font-weight: 500;
}

/* Animação de shake pra erro */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.cad-field.has-error {
  animation: shake 0.3s ease;
}


/* TELA DE ERRO */
.cad-erro-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.cad-erro-modal {
  background: var(--card);
  border-radius: 20px;
  padding: 32px 24px;
  max-width: 400px;
  width: 100%;
  text-align: center;
  animation: slideUp 0.3s ease;
}

.cad-erro-icon {
  color: var(--red);
  margin-bottom: 16px;
}

.cad-erro-modal h2 {
  margin: 0 0 12px;
  font-size: 20px;
}

.cad-erro-msg {
  color: var(--mut);
  font-size: 14px;
  margin: 0 0 24px;
  line-height: 1.5;
}

.cad-erro-acoes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cad-erro-acoes button {
  padding: 14px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.cad-btn-secondary {
  background: var(--bg);
  color: var(--txt);
  border: 1px solid var(--border) !important;
}

.cad-btn-primary {
  background: var(--orange);
  color: white;
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

</style>
