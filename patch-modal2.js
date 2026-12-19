
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// Substituir o modal inteiro de dispositivo bloqueado
const ini = s.indexOf('<!-- Modal Dispositivo Bloqueado -->');
const fim = s.indexOf('<!-- Toast -->');
if (ini === -1 || fim === -1) { console.log('MARCADORES NAO ACHADOS'); process.exit(1); }

const novoModal = `<!-- Modal Dispositivo Bloqueado -->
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
            <div class="dc-row" v-if="dispositivoPermitido?.bateria"><span class="dc-label">Bateria</span><span class="dc-val">{{ dispositivoPermitido.bateria.nivel }}% {{ dispositivoPermitido.bateria.carregando ? '⚡' : '🔋' }}</span></div>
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
            <div class="dc-row" v-if="infoDispositivo?.bateria"><span class="dc-label">Bateria</span><span class="dc-val">{{ infoDispositivo.bateria.nivel }}% {{ infoDispositivo.bateria.carregando ? '⚡' : '🔋' }}</span></div>
          </div>
        </div>

        <div v-if="!solicitacaoEnviada" class="modal-actions">
          <button @click="solicitarPermissao" class="btn-primary btn-interactive">
            🔄 Pedir permissão pra trocar
          </button>
          <button @click="cancelarSolicitacao" class="btn-secondary">
            Cancelar
          </button>
        </div>

        <div v-else class="solicitacao-enviada">
          <p>✅ Solicitação enviada pro Abner!</p>
          <p class="small">Assim que ele aprovar, você entra por este aparelho.</p>
          <button @click="cancelarSolicitacao" class="btn-secondary">Entendi</button>
        </div>
      </div>
    </div>

    `;

s = s.slice(0, ini) + novoModal + s.slice(fim);
fs.writeFileSync(file, s);
console.log('MODAL SUBSTITUIDO OK');
