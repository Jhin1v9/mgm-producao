
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Substituir o responsive atual
const oldResp = `@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar-open .sidebar { transform: translateX(0); }
  .main { margin-left: 0; }
  .btn-menu { display: block; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .dashboard-grid { grid-template-columns: 1fr; }
  .content { padding: 16px; }
}`;

const newResp = `@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar-open .sidebar { transform: translateX(0); }
  .main { margin-left: 0; }
  .btn-menu { display: block; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .dashboard-grid { grid-template-columns: 1fr; }
  .content { padding: 12px; }

  /* TABELA vira CARDS no mobile */
  .table { display: block; }
  .table thead { display: none; }
  .table tbody { display: block; }
  .table tr { 
    display: block; 
    background: var(--card); 
    border-radius: 12px; 
    margin-bottom: 12px; 
    padding: 14px;
    border: 1px solid var(--border);
    box-shadow: 0 2px 8px var(--shadow);
  }
  .table td { 
    display: flex; 
    justify-content: space-between; 
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid var(--border);
    font-size: 14px;
  }
  .table td:last-child { border-bottom: none; }
  .table td::before { 
    content: attr(data-label);
    font-weight: bold;
    color: var(--mut);
    font-size: 12px;
    text-transform: uppercase;
  }
  .table-avatar, .table-avatar-placeholder { width: 48px; height: 48px; }

  /* Stats grid 2 colunas */
  .stats-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stat-value { font-size: 24px; }

  /* Cards compactos */
  .card { padding: 14px; margin-bottom: 12px; }
  .card h3 { font-size: 15px; }

  /* Botões maiores pro dedo */
  .btn-icon { padding: 8px; font-size: 18px; }
  .btn-sm { padding: 8px 14px; font-size: 13px; }

  /* Chat */
  .chat-bubble { max-width: 85%; }

  /* Calendário */
  .cal-num { font-size: 14px; }

  /* Dispositivos */
  .disp-item { flex-wrap: wrap; }

  /* Pedidos */
  .pedido-footer { flex-wrap: wrap; gap: 8px; }
}`;

if (s.includes(oldResp)) {
  s = s.replace(oldResp, newResp);
  console.log('PATCH 1 OK: CSS mobile');
} else {
  console.log('CSS mobile nao bateu');
}

// 2) Adicionar data-label nos TDs
const oldTds = `<td><img v-if="u.foto" :src="u.foto" class="table-avatar"><div v-else class="table-avatar-placeholder">{{ u.nome.charAt(0) }}</div></td>
                  <td>{{ u.nome }}</td>
                  <td class="mono">{{ u.matricula }}</td>
                  <td><span class="badge" :class="u.role">{{ u.role }}</span></td>
                  <td><span class="status-dot" :class="u.status"></span></td>
                  <td>{{ u.mesa || '—' }}</td>`;

const newTds = `<td data-label="Foto"><img v-if="u.foto" :src="u.foto" class="table-avatar"><div v-else class="table-avatar-placeholder">{{ u.nome.charAt(0) }}</div></td>
                  <td data-label="Nome">{{ u.nome }}</td>
                  <td data-label="Matrícula" class="mono">{{ u.matricula }}</td>
                  <td data-label="Função"><span class="badge" :class="u.role">{{ u.role }}</span></td>
                  <td data-label="Status"><span class="status-dot" :class="u.status"></span></td>
                  <td data-label="Mesa">{{ u.mesa || '—' }}</td>`;

if (s.includes(oldTds)) {
  s = s.replace(oldTds, newTds);
  console.log('PATCH 2 OK: data-label');
} else {
  console.log('TDs nao bateram');
}

fs.writeFileSync(f, s);
console.log('PATCH COMPLETO');
