
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(f, 'utf8');

// Adicionar helper de storage robusto no inicio do store
const oldState = `state: () => ({
    user: null,
    sessao: null,
    tentativasLogin: 0
  }),`;

const newState = `state: () => ({
    user: null,
    sessao: null,
    tentativasLogin: 0
  }),

  // Storage robusto: tenta localStorage, cai pra sessionStorage
  _storage: {
    get(k) {
      try { return localStorage.getItem(k) } catch(e) {}
      try { return sessionStorage.getItem(k) } catch(e) {}
      return null
    },
    set(k, v) {
      try { localStorage.setItem(k, v); return } catch(e) {}
      try { sessionStorage.setItem(k, v) } catch(e) {}
    },
    remove(k) {
      try { localStorage.removeItem(k) } catch(e) {}
      try { sessionStorage.removeItem(k) } catch(e) {}
    }
  },`;

if (s.includes(oldState) && !s.includes('_storage:')) {
  s = s.replace(oldState, newState);
  console.log('PATCH 1 OK: _storage helper');
}

// Trocar localStorage por this._storage no login
const oldLogin = `localStorage.setItem('tasukete_sess', JSON.stringify(this.sessao))
            localStorage.setItem('tasukete_user', JSON.stringify(user))`;
const newLogin = `this._storage.set('tasukete_sess', JSON.stringify(this.sessao))
            this._storage.set('tasukete_user', JSON.stringify(user))`;

if (s.includes(oldLogin)) {
  s = s.replace(oldLogin, newLogin);
  console.log('PATCH 2 OK: login usa _storage');
}

// Trocar localStorage por this._storage no checkSession
const oldCheck = `const sess = localStorage.getItem('tasukete_sess')
        const user = localStorage.getItem('tasukete_user')`;
const newCheck = `const sess = this._storage.get('tasukete_sess')
        const user = this._storage.get('tasukete_user')`;

if (s.includes(oldCheck)) {
  s = s.replace(oldCheck, newCheck);
  console.log('PATCH 3 OK: checkSession usa _storage');
}

// Trocar localStorage por this._storage no logout
const oldLogout = `localStorage.removeItem('tasukete_sess')
      localStorage.removeItem('tasukete_user')`;
const newLogout = `this._storage.remove('tasukete_sess')
      this._storage.remove('tasukete_user')`;

if (s.includes(oldLogout)) {
  s = s.replace(oldLogout, newLogout);
  console.log('PATCH 4 OK: logout usa _storage');
}

fs.writeFileSync(f, s);
console.log('PATCHES STORAGE OK');
