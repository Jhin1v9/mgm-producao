
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

const modal = `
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
          <button @click="solicitarPermissao" class="btn-primary btn-interactive">🔄 Pedir permissão pra trocar</button>
          <button @click="cancelarSolicitacao" class="btn-secondary">Cancelar</button>
        </div>

        <div v-else class="solicitacao-enviada">
          <p>✅ Solicitação enviada pro Abner!</p>
          <p class="small">Assim que ele aprovar, você entra por este aparelho.</p>
          <button @click="cancelarSolicitacao" class="btn-secondary">Entendi</button>
        </div>
      </div>
    </div>
`;

// Inserir antes do fechamento do login-box (antes de "</div>\n  </div>\n</template>")
const alvo = "    </div>\n  </div>\n</template>";
const idx = s.lastIndexOf(alvo);
if (idx === -1) { console.log('ALVO NAO ACHADO'); process.exit(1); }
s = s.slice(0, idx) + modal + s.slice(idx);

// Garantir import do DeviceIcon
if (!s.includes('FanucLogo') && !s.includes('DeviceIcon')) {
  s = s.replace("import { useDispositivosStore }", "import DeviceIcon from '../components/DeviceIcon.vue'\nimport { useDispositivosStore }");
}

// CSS do modal (scoped) - anexar antes do </style>
const css = `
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
`;

const fimStyle = s.lastIndexOf('</style>');
s = s.slice(0, fimStyle) + css + '\n' + s.slice(fimStyle);

fs.writeFileSync(file, s);
console.log('MODAL + CSS INSERIDOS OK');
