
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import do store de dispositivos
const oldImport = `import { useTurnosStore } from '../stores/turnos'`;
const newImport = `import { useTurnosStore } from '../stores/turnos'
import { useDispositivosStore } from '../stores/dispositivos'`;

if(s.includes(oldImport)){
  s = s.replace(oldImport, newImport);
  console.log('PATCH 1 OK: import dispositivos');
}

// Adicionar store
const oldStore = `const turnos = useTurnosStore()`;
const newStore = `const turnos = useTurnosStore()
const dispositivos = useDispositivosStore()`;

if(s.includes(oldStore)){
  s = s.replace(oldStore, newStore);
  console.log('PATCH 2 OK: store dispositivos');
}

// Adicionar estado de verificação de dispositivo
const oldState = `const erro = ref('')
const loading = ref(false)`;

const newState = `const erro = ref('')
const loading = ref(false)
const verificandoDispositivo = ref(false)
const dispositivoBloqueado = ref(false)
const infoDispositivo = ref(null)
const solicitacaoEnviada = ref(false)`;

if(s.includes(oldState)){
  s = s.replace(oldState, newState);
  console.log('PATCH 3 OK: estado');
}

// Atualizar função fazerLogin pra verificar dispositivo
const oldFazerLogin = `const fazerLogin = async () => {
  if (!matricula.value) return

  loading.value = true
  erro.value = ''

  try {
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
  }
}`;

const newFazerLogin = `const fazerLogin = async () => {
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
}`;

if(s.includes(oldFazerLogin)){
  s = s.replace(oldFazerLogin, newFazerLogin);
  console.log('PATCH 4 OK: fazerLogin com verificação');
}

// Adicionar modal de dispositivo bloqueado no template
const oldTemplateEnd = `    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>`;

const newTemplateEnd = `    <!-- Modal Dispositivo Bloqueado -->
    <div v-if="dispositivoBloqueado" class="modal">
      <div class="modal-content">
        <div class="modal-icon">📱</div>
        <h2>Dispositivo Não Autorizado</h2>
        <p>Este login já está sendo usado em outro dispositivo.</p>

        <div class="device-info">
          <DeviceIcon :tipo="infoDispositivo?.tipo" :size="48" />
          <div>
            <p class="device-name">{{ infoDispositivo?.nomeAmigavel }}</p>
            <p class="device-ip">IP: {{ infoDispositivo?.ip }}</p>
            <p v-if="infoDispositivo?.bateria" class="device-battery">
              Bateria: {{ infoDispositivo.bateria.nivel }}%
            </p>
          </div>
        </div>

        <div v-if="!solicitacaoEnviada" class="modal-actions">
          <button @click="solicitarPermissao" class="btn-primary">
            Pedir Permissão
          </button>
          <button @click="cancelarSolicitacao" class="btn-secondary">
            Cancelar
          </button>
        </div>

        <div v-else class="solicitacao-enviada">
          <p>✅ Solicitação enviada!</p>
          <p class="small">Aguarde aprovação do administrador.</p>
          <button @click="cancelarSolicitacao" class="btn-secondary">
            Entendi
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>`;

if(s.includes(oldTemplateEnd)){
  s = s.replace(oldTemplateEnd, newTemplateEnd);
  console.log('PATCH 5 OK: modal no template');
}

// Adicionar import do DeviceIcon
const oldImport2 = `import { useDispositivosStore } from '../stores/dispositivos'`;
const newImport2 = `import { useDispositivosStore } from '../stores/dispositivos'
import DeviceIcon from '../components/DeviceIcon.vue'`;

if(s.includes(oldImport2)){
  s = s.replace(oldImport2, newImport2);
  console.log('PATCH 6 OK: import DeviceIcon');
}

// Adicionar estilos do modal
const oldStyleEnd = `/* Toast */
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #1c2330;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: bold;
  z-index: 999;
}`;

const newStyleEnd = `/* Modal Dispositivo */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 20px;
  padding: 30px;
  max-width: 400px;
  width: 100%;
  text-align: center;
}

.modal-icon {
  font-size: 60px;
  margin-bottom: 16px;
}

.modal-content h2 {
  font-size: 22px;
  margin-bottom: 8px;
  color: #dc2626;
}

.modal-content > p {
  color: #67707e;
  margin-bottom: 20px;
}

.device-info {
  background: #f5f6f8;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  text-align: left;
}

.device-name {
  font-weight: bold;
  font-size: 16px;
}

.device-ip, .device-battery {
  font-size: 13px;
  color: #67707e;
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-actions .btn-primary {
  width: 100%;
}

.btn-secondary {
  width: 100%;
  padding: 14px;
  background: #e5e7eb;
  border-radius: 10px;
  font-weight: bold;
}

.solicitacao-enviada {
  text-align: center;
}

.solicitacao-enviada p:first-child {
  font-size: 18px;
  color: #16a34a;
  font-weight: bold;
  margin-bottom: 8px;
}

.solicitacao-enviada .small {
  font-size: 14px;
  color: #67707e;
  margin-bottom: 20px;
}

/* Toast */
.toast {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #1c2330;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: bold;
  z-index: 999;
}`;

if(s.includes(oldStyleEnd)){
  s = s.replace(oldStyleEnd, newStyleEnd);
  console.log('PATCH 7 OK: estilos');
}

fs.writeFileSync(file, s);
console.log('PATCH LOGIN DEVICE COMPLETO!');
