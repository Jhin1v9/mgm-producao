
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(f, 'utf8');

const oldCheck = `async checkSession() {
      const sess = localStorage.getItem('tasukete_sess')
      const user = localStorage.getItem('tasukete_user')

      if (sess && user) {
        const sessData = JSON.parse(sess)
        if (sessData.expires > Date.now()) {
          this.sessao = sessData
          this.user = JSON.parse(user)
          return true
        }
      }
      return false
    },`;

const newCheck = `async checkSession() {
      try {
        const sess = localStorage.getItem('tasukete_sess')
        const user = localStorage.getItem('tasukete_user')

        if (sess && user) {
          const sessData = JSON.parse(sess)
          const userData = JSON.parse(user)
          const agora = Date.now()
          const valido = sessData.expires > agora

          console.log('[AUTH] checkSession:', { 
            temSess: !!sess, 
            temUser: !!user, 
            expires: new Date(sessData.expires).toISOString().slice(0,16),
            agora: new Date(agora).toISOString().slice(0,16),
            valido,
            userNome: userData?.nome
          })

          if (valido && userData) {
            this.sessao = sessData
            this.user = userData
            console.log('[AUTH] sessao restaurada:', this.user.nome)
            return true
          }
        }
        console.log('[AUTH] sessao invalida ou vazia')
        return false
      } catch (e) {
        console.error('[AUTH] checkSession ERRO:', e.message)
        return false
      }
    },`;

if (s.includes(oldCheck)) {
  s = s.replace(oldCheck, newCheck);
  fs.writeFileSync(f, s);
  console.log('PATCH OK: checkSession com logs e try/catch');
} else {
  console.log('NAO ACHOU checkSession');
}
