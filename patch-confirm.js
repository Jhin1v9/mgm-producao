
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

const inicio = s.indexOf('const fazerLogin = async () => {');
const fim = s.indexOf('const cancelarSolicitacao = () => {');
if (inicio === -1 || fim === -1) { console.log('NAO ACHEU MARCADORES'); process.exit(1); }

const novo = `const entrar = async (user) => {
  try {
    await turnos.inicializarTurno(user.id)
  } catch(e) {
    console.error('Erro ao inicializar turno:', e)
  }
  if (user.role === 'owner' || user.role === 'admin') {
    router.push('/workspace')
  } else {
    router.push('/producao')
  }
}

const fazerLogin = async () => {
  if (!matricula.value) return

  loading.value = true
  erro.value = ''
  verificandoDispositivo.value = true

  try {
    // 1) Validar numero (ID + senha juntos)
    const user = await auth.login(matricula.value)

    // 2) Coletar info do dispositivo
    const info = await dispositivos.coletarInfoDispositivo()
    infoDispositivo.value = info

    // 3) OWNER entra livre (bootstrap - senao ninguem aprova ninguem)
    if (user.role === 'owner') {
      const r = await dispositivos.verificarAutorizacao(user.id)
      if (!r.autorizado) {
        await dispositivos.autorizarDispositivo(user.id, info, 'Owner (auto)')
      }
      await dispositivos.registrarAcesso(info.deviceId)
      await entrar(user)
      return
    }

    // 4) Elias/operarios: dispositivo TEM que estar autorizado
    let resultado = await dispositivos.verificarAutorizacao(user.id)
    if (!resultado.autorizado && resultado.motivo === 'primeiro_acesso') {
      // compat: dispositivos antigos salvos pela matricula
      const r2 = await dispositivos.verificarAutorizacao(String(user.matricula))
      if (r2.autorizado) resultado = r2
    }

    if (!resultado.autorizado) {
      // PRIMEIRO ACESSO ou DISPOSITIVO NOVO: pede confirmacao pro Owner
      await dispositivos.solicitarAutorizacao(user.id, user.nome, info)
      dispositivoBloqueado.value = true
      solicitacaoEnviada.value = true
      auth.logout()
      loading.value = false
      verificandoDispositivo.value = false
      return
    }

    // 5) Dispositivo aprovado: registra e entra
    await dispositivos.registrarAcesso(info.deviceId)
    await entrar(user)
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

`;

s = s.slice(0, inicio) + novo + s.slice(fim);
fs.writeFileSync(file, s);
console.log('FAZERLOGIN REESCRITO OK');
