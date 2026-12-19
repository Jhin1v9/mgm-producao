
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Producao.vue';
let s = fs.readFileSync(file, 'utf8');

// 1. Adicionar estado do intervalo
const oldState = `const emIntervalo = ref(false)
const modalRegistro = ref(false)`;

const newState = `const emIntervalo = ref(false)
const intervaloInicio = ref(null)
const intervaloDuracao = ref(0) // minutos
const intervaloRestante = ref(0)
const intervaloTimer = ref(null)
const modalIntervalo = ref(false)
const modalConfirmacaoIntervalo = ref(false)
const modalRegistro = ref(false)`;

if(s.includes(oldState)){
  s = s.replace(oldState, newState);
  console.log('PATCH 1 OK: estado intervalo');
}

// 2. Substituir função toggleIntervalo
const oldToggle = `const toggleIntervalo = () => {
  emIntervalo.value = !emIntervalo.value
  mostrarToast(emIntervalo.value ? 'Intervalo iniciado' : 'Voltou ao trabalho')
}`;

const newToggle = `const toggleIntervalo = () => {
  if (!emIntervalo.value) {
    // Abrir modal de seleção de tempo
    modalIntervalo.value = true
  } else {
    // Voltar ao trabalho
    finalizarIntervalo()
  }
}

const selecionarTempoIntervalo = (minutos) => {
  intervaloDuracao.value = minutos
  modalIntervalo.value = false
  modalConfirmacaoIntervalo.value = true
}

const confirmarIntervalo = () => {
  modalConfirmacaoIntervalo.value = false
  iniciarIntervalo(intervaloDuracao.value)
}

const cancelarIntervalo = () => {
  modalIntervalo.value = false
  modalConfirmacaoIntervalo.value = false
}

const iniciarIntervalo = async (minutos) => {
  emIntervalo.value = true
  intervaloInicio.value = Date.now()
  intervaloRestante.value = minutos

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' foi pro intervalo (' + minutos + 'min)', {
    userId: auth.user?.id,
    duracao: minutos,
    inicio: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('intervalo')

  // Iniciar timer
  intervaloTimer.value = setInterval(() => {
    intervaloRestante.value--
    if (intervaloRestante.value <= 0) {
      finalizarIntervaloAutomatico()
    }
  }, 60000) // 1 minuto

  mostrarToast('Intervalo de ' + minutos + 'min iniciado!')
}

const finalizarIntervalo = async () => {
  clearInterval(intervaloTimer.value)

  const duracaoReal = Math.round((Date.now() - intervaloInicio.value) / 60000)

  emIntervalo.value = false
  intervaloInicio.value = null
  intervaloRestante.value = 0

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' voltou do intervalo (' + duracaoReal + 'min)', {
    userId: auth.user?.id,
    duracao: duracaoReal,
    fim: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('ativo')

  mostrarToast('Voltou ao trabalho!')
}

const finalizarIntervaloAutomatico = async () => {
  clearInterval(intervaloTimer.value)

  emIntervalo.value = false
  intervaloInicio.value = null
  intervaloRestante.value = 0

  // Registrar log
  await registrarLog('intervalo', auth.user?.nome + ' intervalo automático finalizado', {
    userId: auth.user?.id,
    fim: Date.now()
  })

  // Atualizar status no turno
  await atualizarStatusTurno('ativo')

  mostrarToast('Intervalo finalizado automaticamente!')
}

const atualizarStatusTurno = async (status) => {
  // Implementar atualização no Supabase/IndexedDB
  console.log('Status turno:', status)
}

const registrarLog = async (tipo, descricao, dados) => {
  // Implementar registro de log
  console.log('Log:', tipo, descricao)
}`;

if(s.includes(oldToggle)){
  s = s.replace(oldToggle, newToggle);
  console.log('PATCH 2 OK: funções intervalo');
}

// 3. Atualizar template do botão INTERVALO
const oldBtnIntervalo = `<button @click="toggleIntervalo" class="btn-intervalo" :class="{ ativo: emIntervalo }">
        <span class="icone">☕</span>
        <span>{{ emIntervalo ? 'VOLTAR' : 'INTERVALO' }}</span>
      </button>`;

const newBtnIntervalo = `<button @click="toggleIntervalo" class="btn-intervalo" :class="{ ativo: emIntervalo }">
        <span class="icone">☕</span>
        <span v-if="!emIntervalo">INTERVALO</span>
        <span v-else>{{ intervaloRestante }}min restantes</span>
      </button>`;

if(s.includes(oldBtnIntervalo)){
  s = s.replace(oldBtnIntervalo, newBtnIntervalo);
  console.log('PATCH 3 OK: botão intervalo');
}

// 4. Adicionar modais de intervalo no template
const oldModalRegistro = `    <!-- Modal de Registro -->`;

const newModais = `    <!-- Modal Selecionar Tempo Intervalo -->
    <div v-if="modalIntervalo" class="modal">
      <div class="modal-content">
        <h3>☕ Intervalo</h3>
        <p>Selecione o tempo do intervalo:</p>

        <div class="opcoes-intervalo">
          <button @click="selecionarTempoIntervalo(15)" class="opcao-intervalo">
            <span class="tempo">15</span>
            <span class="unidade">minutos</span>
          </button>
          <button @click="selecionarTempoIntervalo(20)" class="opcao-intervalo">
            <span class="tempo">20</span>
            <span class="unidade">minutos</span>
          </button>
        </div>

        <button @click="cancelarIntervalo" class="btn-cancelar-modal">Cancelar</button>
      </div>
    </div>

    <!-- Modal Confirmação Intervalo -->
    <div v-if="modalConfirmacaoIntervalo" class="modal">
      <div class="modal-content">
        <h3>Confirmar Intervalo</h3>
        <p>Deseja confirmar intervalo de <strong>{{ intervaloDuracao }} minutos</strong>?</p>

        <div class="modal-botoes-confirmacao">
          <button @click="confirmarIntervalo" class="btn-sim">SIM</button>
          <button @click="cancelarIntervalo" class="btn-nao">NÃO</button>
        </div>
      </div>
    </div>

    <!-- Modal de Registro -->`;

if(s.includes(oldModalRegistro)){
  s = s.replace(oldModalRegistro, newModais);
  console.log('PATCH 4 OK: modais intervalo');
}

// 5. Adicionar estilos dos modais de intervalo
const oldStyleEnd = `/* Toast */
.toast {`;

const newStyleEnd = `/* Modal Intervalo */
.opcoes-intervalo {
  display: flex;
  gap: 16px;
  margin: 20px 0;
}

.opcao-intervalo {
  flex: 1;
  padding: 24px;
  background: #f5f6f8;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.opcao-intervalo:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.opcao-intervalo .tempo {
  font-size: 36px;
  font-weight: bold;
  color: #3b82f6;
}

.opcao-intervalo .unidade {
  font-size: 14px;
  color: #67707e;
}

.btn-cancelar-modal {
  width: 100%;
  padding: 14px;
  background: #e5e7eb;
  border-radius: 10px;
  font-weight: bold;
}

.modal-botoes-confirmacao {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.btn-sim, .btn-nao {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  font-size: 18px;
  font-weight: bold;
}

.btn-sim {
  background: #16a34a;
  color: white;
}

.btn-nao {
  background: #dc2626;
  color: white;
}

/* Toast */
.toast {`;

if(s.includes(oldStyleEnd)){
  s = s.replace(oldStyleEnd, newStyleEnd);
  console.log('PATCH 5 OK: estilos');
}

fs.writeFileSync(file, s);
console.log('PATCH INTERVALO COMPLETO!');
