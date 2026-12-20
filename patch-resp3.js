
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Regex pro responsive
const respRegex = /@media \(max-width: 768px\) \{[\s\S]*?\n\}/;
const respMatch = s.match(respRegex);
console.log('Responsive match:', respMatch ? 'SIM' : 'NAO');

if (respMatch) {
  const newResp = `@media (max-width: 768px) {
  .sidebar { transform: translateX(-100%); }
  .sidebar-open .sidebar { transform: translateX(0); }
  .main { margin-left: 0; }
  .btn-menu { display: block; }
  .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
  .dashboard-grid { grid-template-columns: 1fr; }
  .content { padding: 12px; }
  .table { display: block; }
  .table thead { display: none; }
  .table tbody { display: block; }
  .table tr { display: block; background: var(--card); border-radius: 12px; margin-bottom: 12px; padding: 14px; border: 1px solid var(--border); box-shadow: 0 2px 8px var(--shadow); }
  .table td { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
  .table td:last-child { border-bottom: none; }
  .table td::before { content: attr(data-label); font-weight: bold; color: var(--mut); font-size: 12px; text-transform: uppercase; }
  .table-avatar, .table-avatar-placeholder { width: 48px; height: 48px; }
  .stats-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stat-value { font-size: 24px; }
  .card { padding: 14px; margin-bottom: 12px; }
  .card h3 { font-size: 15px; }
  .btn-icon { padding: 8px; font-size: 18px; }
  .btn-sm { padding: 8px 14px; font-size: 13px; }
  .chat-bubble { max-width: 85%; }
  .cal-num { font-size: 14px; }
  .disp-item { flex-wrap: wrap; }
  .pedido-footer { flex-wrap: wrap; gap: 8px; }
}`;
  s = s.replace(respRegex, newResp);
  console.log('PATCH 1 OK (regex): responsive');
}

// 2) Regex pros TDs - adicionar data-label
const tdRegex = /<td>(?!<)/g;
// Nao, isso e perigoso. Vamos fazer replace especifico nos TDs da equipe
const equipeRegex = /(<tr v-for="u in equipe"[\s\S]*?<\/tr>)/;
const equipeMatch = s.match(equipeRegex);
if (equipeMatch) {
  let equipeBlock = equipeMatch[1];
  // Adicionar data-label em cada TD
  equipeBlock = equipeBlock
    .replace(/<td><img/, '<td data-label="Foto"><img')
    .replace(/<td>\{\{ u\.nome \}\}\<\/td>/, '<td data-label="Nome">{{ u.nome }}</td>')
    .replace(/<td class="mono">\{\{ u\.matricula \}\}\<\/td>/, '<td data-label="Matrícula" class="mono">{{ u.matricula }}</td>')
    .replace(/<td><span class="badge"/, '<td data-label="Função"><span class="badge"')
    .replace(/<td><span class="status-dot"/, '<td data-label="Status"><span class="status-dot"')
    .replace(/<td>\{\{ u\.mesa \|\| '—' \}\}\<\/td>/, '<td data-label="Mesa">{{ u.mesa || \'—\' }}</td>')
    .replace(/<td>\{\{ u\.producao \|\| 0 \}\} peças\<\/td>/, '<td data-label="Produção">{{ u.producao || 0 }} peças</td>')
    .replace(/<td>\s*<button @click="editarUsuario"/, '<td data-label="Ações"><button @click="editarUsuario"');
  s = s.replace(equipeMatch[1], equipeBlock);
  console.log('PATCH 2 OK (regex): data-label');
}

fs.writeFileSync(f, s);
console.log('PATCH COMPLETO');
