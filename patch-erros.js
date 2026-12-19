
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/views/Login.vue';
let s = fs.readFileSync(file, 'utf8');

// 1) Helper de erro claro (linguagem natural) antes do fazerLogin
const anchor = 'const fazerLogin = async () => {';
const helper = `// Erro claro com linguagem natural - nunca falhar silencioso
const traduzirErro = (e) => {
  const msg = (e && e.message) ? String(e.message) : ''
  if (/not found|não encontrada|no rows/i.test(msg)) return 'Matrícula não encontrada. Confere o número e tenta de novo.'
  if (/desativad/i.test(msg)) return 'Esse usuário tá desativado. Chama o Abner pra reativar.'
  if (/indexeddb|database|QuotaExceeded/i.test(msg)) return 'Erro no banco local do navegador. Recarrega a página. Se não resolver: configurações do site > limpar dados.'
  if (/network|failed to fetch|timeout|conex/i.test(msg)) return 'Sem conexão com a internet. Verifica o WiFi/dados móveis.'
  if (/VersionError|version/i.test(msg)) return 'Banco de dados desatualizado. Recarrega a página com Ctrl+Shift+R.'
  if (/denied|permiss/i.test(msg)) return 'Permissão negada. Libera o acesso nas configurações do navegador.'
  return 'Algo deu errado: ' + msg.slice(0, 80)
}

${anchor}`;

if (s.includes(anchor) && !s.includes('traduzirErro')) {
  s = s.replace(anchor, helper);
  console.log('PATCH 1 OK: helper traduzirErro');
}

// 2) Usar no catch do fazerLogin
const oldCatch = `  } catch (e) {
    erro.value = e.message
  } finally {
    loading.value = false
    verificandoDispositivo.value = false
  }
}`;
const newCatch = `  } catch (e) {
    console.error('[LOGIN ERRO]', e)
    erro.value = traduzirErro(e)
  } finally {
    loading.value = false
    verificandoDispositivo.value = false
  }
}`;

if (s.includes(oldCatch)) {
  s = s.replace(oldCatch, newCatch);
  console.log('PATCH 2 OK: catch com traduzirErro');
}

fs.writeFileSync(file, s);
console.log('PATCH ERROS CLAROS OK');
