<template>
  <!-- BOTÃO FLUTUANTE -->
  <button @click="abrirModal" class="bug-fab" title="Reportar bug ou sugerir melhoria">
    <Bug :size="24" />
  </button>

  <!-- MODAL -->
  <div v-if="modalAberto" class="bug-overlay" @click="fecharModal">
    <div class="bug-modal" @click.stop>
      <!-- HEADER -->
      <div class="bug-header">
        <h3>{{ modo === 'bug' ? '🐛 Reportar Bug' : '💡 Sugerir Melhoria' }}</h3>
        <button @click="fecharModal" class="bug-close">×</button>
      </div>

      <!-- TABS -->
      <div class="bug-tabs">
        <button @click="modo = 'bug'" :class="{ active: modo === 'bug' }" class="bug-tab bug">
          🐛 Bug
        </button>
        <button @click="modo = 'melhoria'" :class="{ active: modo === 'melhoria' }" class="bug-tab melhoria">
          💡 Melhoria
        </button>
      </div>

      <!-- FORM BUG -->
      <div v-if="modo === 'bug'" class="bug-form">
        <div class="bug-field">
          <label>Título do bug *</label>
          <input v-model="formBug.titulo" type="text" placeholder="Ex: Botão de salvar não funciona">
        </div>

        <div class="bug-field">
          <label>Onde aconteceu? *</label>
          <select v-model="formBug.onde">
            <option value="">Selecione...</option>
            <option value="login">Tela de login</option>
            <option value="dashboard">Dashboard / Visão Geral</option>
            <option value="producao">Produção</option>
            <option value="equipe">Equipe</option>
            <option value="chat">Chat</option>
            <option value="pedidos">Pedidos</option>
            <option value="calendario">Calendário</option>
            <option value="relatorios">Relatórios</option>
            <option value="mapa">Mapa da Fábrica</option>
            <option value="dispositivos">Dispositivos</option>
            <option value="horas">Controle de Horas</option>
            <option value="setup">Setup Inteligente</option>
            <option value="config">Configurações</option>
            <option value="operario">Modo Operário</option>
            <option value="outro">Outro</option>
          </select>
        </div>

        <div class="bug-field">
          <label>O que tá acontecendo de errado? *</label>
          <textarea v-model="formBug.oqueAconteceu" rows="3" placeholder="Descreva o problema..."></textarea>
        </div>

        <div class="bug-field">
          <label>O que deveria acontecer? *</label>
          <textarea v-model="formBug.oqueDeveria" rows="2" placeholder="Descreva o comportamento esperado..."></textarea>
        </div>

        <div class="bug-field">
          <label>Prioridade</label>
          <select v-model="formBug.prioridade">
            <option value="baixa">🟢 Baixa — incomoda mas não impede</option>
            <option value="media">🟡 Média — atrapalha o trabalho</option>
            <option value="alta">🟠 Alta — impede de trabalhar</option>
            <option value="critica">🔴 Crítica — sistema parado</option>
          </select>
        </div>

        <!-- SCREENSHOT -->
        <div class="bug-field">
          <label>Print da tela (opcional)</label>
          <input type="file" ref="fileInput" @change="processarScreenshot" accept="image/*" style="display: none">
          <button @click="$refs.fileInput.click()" class="bug-btn-screenshot">
            <Camera :size="18" />
            {{ formBug.screenshot ? '✅ Print anexada' : 'Anexar print' }}
          </button>
          <img v-if="formBug.screenshot" :src="formBug.screenshot" class="bug-preview">
        </div>
      </div>

      <!-- FORM MELHORIA -->
      <div v-else class="bug-form">
        <div class="bug-field">
          <label>Título da sugestão *</label>
          <input v-model="formMelhoria.titulo" type="text" placeholder="Ex: Adicionar filtro por data no relatório">
        </div>

        <div class="bug-field">
          <label>Categoria</label>
          <select v-model="formMelhoria.categoria">
            <option value="ux">🎨 UX / Interface</option>
            <option value="funcionalidade">⚙️ Funcionalidade</option>
            <option value="performance">🚀 Performance</option>
            <option value="visual">✨ Visual / Design</option>
            <option value="outro">📦 Outro</option>
          </select>
        </div>

        <div class="bug-field">
          <label>Descreva sua ideia *</label>
          <textarea v-model="formMelhoria.descricao" rows="4" placeholder="Explique como funcionaria e por que seria útil..."></textarea>
        </div>
      </div>

      <!-- FOOTER -->
      <div class="bug-footer">
        <button @click="fecharModal" class="bug-btn-cancelar">Cancelar</button>
        <button @click="enviar" class="bug-btn-enviar" :disabled="enviando">
          {{ enviando ? 'Enviando...' : (modo === 'bug' ? 'Reportar Bug' : 'Enviar Sugestão') }}
        </button>
      </div>
    </div>
  </div>

  <!-- TOAST -->
  <div v-if="toast.mostrar" class="bug-toast" :class="toast.tipo">
    {{ toast.mensagem }}
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useBugsStore } from '../stores/bugs'
import { Bug, Camera } from 'lucide-vue-next'

const bugsStore = useBugsStore()

const modalAberto = ref(false)
const modo = ref('bug') // 'bug' ou 'melhoria'
const enviando = ref(false)
const fileInput = ref(null)

const formBug = ref({
  titulo: '',
  onde: '',
  oqueAconteceu: '',
  oqueDeveria: '',
  prioridade: 'media',
  screenshot: null
})

const formMelhoria = ref({
  titulo: '',
  categoria: 'ux',
  descricao: ''
})

const toast = ref({ mostrar: false, mensagem: '', tipo: '' })

const mostrarToast = (msg, tipo = 'sucesso') => {
  toast.value = { mostrar: true, mensagem: msg, tipo }
  setTimeout(() => { toast.value.mostrar = false }, 3000)
}

const abrirModal = () => {
  modalAberto.value = true
  // Resetar forms
  formBug.value = { titulo: '', onde: '', oqueAconteceu: '', oqueDeveria: '', prioridade: 'media', screenshot: null }
  formMelhoria.value = { titulo: '', categoria: 'ux', descricao: '' }
}

const fecharModal = () => {
  modalAberto.value = false
}

const processarScreenshot = (e) => {
  const file = e.target.files[0]
  if (!file) return

  // Comprimir imagem
  const reader = new FileReader()
  reader.onload = (ev) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const maxWidth = 800
      const scale = maxWidth / img.width
      canvas.width = maxWidth
      canvas.height = img.height * scale

      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      formBug.value.screenshot = canvas.toDataURL('image/jpeg', 0.7)
    }
    img.src = ev.target.result
  }
  reader.readAsDataURL(file)
  e.target.value = ''
}

const enviar = async () => {
  // Validar
  if (modo.value === 'bug') {
    if (!formBug.value.titulo || !formBug.value.onde || !formBug.value.oqueAconteceu || !formBug.value.oqueDeveria) {
      mostrarToast('Preencha todos os campos obrigatórios', 'erro')
      return
    }
  } else {
    if (!formMelhoria.value.titulo || !formMelhoria.value.descricao) {
      mostrarToast('Preencha todos os campos obrigatórios', 'erro')
      return
    }
  }

  enviando.value = true

  try {
    if (modo.value === 'bug') {
      await bugsStore.reportarBug({
        titulo: formBug.value.titulo,
        onde: formBug.value.onde,
        oqueAconteceu: formBug.value.oqueAconteceu,
        oqueDeveria: formBug.value.oqueDeveria,
        prioridade: formBug.value.prioridade,
        screenshot: formBug.value.screenshot,
        deviceNome: navigator.userAgent.slice(0, 50)
      })
      mostrarToast('Bug reportado! Obrigado 🙏')
    } else {
      await bugsStore.sugerirMelhoria({
        titulo: formMelhoria.value.titulo,
        descricao: formMelhoria.value.descricao,
        categoria: formMelhoria.value.categoria,
        deviceNome: navigator.userAgent.slice(0, 50)
      })
      mostrarToast('Sugestão enviada! Obrigado 💡')
    }

    fecharModal()
  } catch (e) {
    mostrarToast('Erro ao enviar: ' + e.message, 'erro')
  } finally {
    enviando.value = false
  }
}
</script>

<style scoped>
/* BOTÃO FLUTUANTE */
.bug-fab {
  position: fixed;
  bottom: 90px;
  right: 16px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--red);
  color: white;
  border: none;
  cursor: pointer;
  z-index: 150;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4);
  transition: all 0.2s;
}

.bug-fab:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
}

/* MODAL */
.bug-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 400;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

@media (min-width: 640px) {
  .bug-overlay {
    align-items: center;
    padding: 20px;
  }
}

.bug-modal {
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  background: var(--card);
  border-radius: 20px 20px 0 0;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

@media (min-width: 640px) {
  .bug-modal {
    border-radius: 20px;
  }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

/* HEADER */
.bug-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0;
}

.bug-header h3 {
  margin: 0;
  font-size: 18px;
}

.bug-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: var(--bg);
  color: var(--mut);
  font-size: 20px;
  cursor: pointer;
}

/* TABS */
.bug-tabs {
  display: flex;
  gap: 8px;
  padding: 16px 20px;
}

.bug-tab {
  flex: 1;
  padding: 12px;
  border-radius: 10px;
  border: 2px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.bug-tab.active.bug {
  background: var(--red);
  color: white;
  border-color: var(--red);
}

.bug-tab.active.melhoria {
  background: var(--blue);
  color: white;
  border-color: var(--blue);
}

/* FORM */
.bug-form {
  padding: 0 20px;
}

.bug-field {
  margin-bottom: 16px;
}

.bug-field label {
  display: block;
  font-size: 13px;
  color: var(--mut);
  margin-bottom: 6px;
  font-weight: 500;
}

.bug-field input,
.bug-field select,
.bug-field textarea {
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 14px;
  font-family: inherit;
}

.bug-field input:focus,
.bug-field select:focus,
.bug-field textarea:focus {
  border-color: var(--orange);
  outline: none;
}

/* SCREENSHOT */
.bug-btn-screenshot {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 10px;
  border: 2px dashed var(--border);
  background: var(--bg);
  color: var(--mut);
  font-size: 14px;
  cursor: pointer;
}

.bug-btn-screenshot:hover {
  border-color: var(--orange);
  color: var(--orange);
}

.bug-preview {
  margin-top: 8px;
  max-width: 100%;
  border-radius: 8px;
  border: 1px solid var(--border);
}

/* FOOTER */
.bug-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px 20px;
}

.bug-btn-cancelar {
  flex: 1;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 15px;
  cursor: pointer;
}

.bug-btn-enviar {
  flex: 2;
  padding: 14px;
  border-radius: 12px;
  border: none;
  background: var(--red);
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.bug-btn-enviar:disabled {
  opacity: 0.6;
}

/* TOAST */
.bug-toast {
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 28px;
  border-radius: 28px;
  font-size: 15px;
  font-weight: 600;
  color: white;
  z-index: 500;
  animation: toastIn 0.3s, toastOut 0.3s 2.7s;
}

.bug-toast.sucesso { background: var(--green); }
.bug-toast.erro { background: var(--red); }

@keyframes toastIn {
  from { opacity: 0; transform: translateX(-50%) translateY(20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

@keyframes toastOut {
  from { opacity: 1; }
  to { opacity: 0; }
}
</style>
