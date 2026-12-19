
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Workspace.vue';
let s = fs.readFileSync(f, 'utf8');

// 1) Substituir onMounted com logs e tratamento de erro
const oldMounted = `onMounted(async () => {
  // Carregar dados reais dos stores
  try {
    await producaoStore.carregarRegistrosHoje()
  } catch(e) { console.log('producao:', e.message) }
  try {
    await pedidosStore.carregarPedidos(auth.user?.id)
  } catch(e) { console.log('pedidos:', e.message) }
  try {
    await chatStore.carregarConversas(auth.user?.id)
    await chatStore.carregarMensagens('geral')
  } catch(e) { console.log('chat:', e.message) }
  try {
    await dispositivosStore.carregarDispositivos()
    await dispositivosStore.carregarSolicitacoes()
  } catch(e) { console.log('dispositivos:', e.message) }
  try {
    const usuarios = await auth.getUsuarios()
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
  } catch(e) { console.log('equipe:', e.message) }
})`;

const newMounted = `const carregando = ref(true)

onMounted(async () => {
  console.log('[WS] onMounted iniciando')

  // Equipe
  try {
    const usuarios = await auth.getUsuarios()
    console.log('[WS] usuarios:', usuarios.length, usuarios.map(u=>u.nome).join(', '))
    equipe.value = usuarios.map(u => ({
      ...u,
      status: 'active',
      mesa: '—',
      producao: 0
    }))
  } catch(e) {
    console.error('[WS] equipe erro:', e.message, e)
  }

  // Produção
  try {
    await producaoStore.carregarRegistrosHoje()
    console.log('[WS] producao registros:', producaoStore.registros.length, 'hoje:', producaoStore.producaoHoje)
  } catch(e) {
    console.error('[WS] producao erro:', e.message, e)
  }

  // Pedidos
  try {
    await pedidosStore.carregarPedidos(auth.user?.id)
    console.log('[WS] pedidos:', pedidosStore.pedidos.length)
  } catch(e) {
    console.error('[WS] pedidos erro:', e.message, e)
  }

  // Dispositivos
  try {
    await dispositivosStore.carregarDispositivos()
    await dispositivosStore.carregarSolicitacoes()
    console.log('[WS] dispositivos:', dispositivosStore.dispositivosAutorizados.length, 'solicitacoes:', dispositivosStore.solicitacoesPendentes.length)
  } catch(e) {
    console.error('[WS] dispositivos erro:', e.message, e)
  }

  carregando.value = false
  console.log('[WS] onMounted completo')
})`;

if (s.includes(oldMounted)) {
  s = s.replace(oldMounted, newMounted);
  console.log('PATCH 1 OK: onMounted com logs');
} else {
  console.log('PATCH 1: onMounted nao achou');
}

// 2) Adicionar estado carregando no inicio do script
const oldState = `const notificacoesNaoLidas = computed(() => dispositivosStore.totalPendentes || 0)`;
const newState = `const notificacoesNaoLidas = computed(() => dispositivosStore.totalPendentes || 0)
const carregando = ref(true)`;

if (s.includes(oldState) && !s.includes('const carregando = ref(true)')) {
  s = s.replace(oldState, newState);
  console.log('PATCH 2 OK: estado carregando');
}

// 3) Loading state no template da equipe
const oldTbody = `<tbody>
                <tr v-for="u in equipe" :key="u.id">`;
const newTbody = `<tbody>
                <tr v-if="carregando">
                  <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
                    <div class="spinner"></div>
                    <p>Carregando equipe...</p>
                  </td>
                </tr>
                <tr v-else-if="equipe.length === 0">
                  <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
                    Nenhum usuário encontrado
                  </td>
                </tr>
                <tr v-for="u in equipe" :key="u.id">`;

if (s.includes(oldTbody)) {
  s = s.replace(oldTbody, newTbody);
  console.log('PATCH 3 OK: loading equipe');
}

// 4) CSS do spinner
const oldStyle = `.sidebar {`;
const newStyle = `.spinner {
  width: 32px; height: 32px; border: 3px solid var(--border);
  border-top-color: var(--orange); border-radius: 50%;
  animation: spin 1s linear infinite; margin: 0 auto 12px;
}
@keyframes spin { to { transform: rotate(360deg); } }

.sidebar {`;

if (s.includes(oldStyle) && !s.includes('.spinner {')) {
  s = s.replace(oldStyle, newStyle);
  console.log('PATCH 4 OK: spinner css');
}

fs.writeFileSync(f, s);
console.log('PATCH COMPLETO');
