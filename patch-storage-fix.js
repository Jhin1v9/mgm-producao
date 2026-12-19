
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(f, 'utf8');

// Remover _storage do store (Pinia não preserva)
const oldStorage = `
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

if (s.includes(oldStorage)) {
  s = s.replace(oldStorage, '');
  console.log('PATCH 1 OK: _storage removido do store');
}

// Adicionar _storage como constante no topo do arquivo
const oldImport = `import { defineStore } from 'pinia'`;
const newImport = `import { defineStore } from 'pinia'

// Storage robusto: tenta localStorage, cai pra sessionStorage
const _storage = {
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
}`;

if (s.includes(oldImport) && !s.includes('const _storage = {')) {
  s = s.replace(oldImport, newImport);
  console.log('PATCH 2 OK: _storage como constante');
}

// Trocar this._storage por _storage
s = s.split('this._storage.get(').join('_storage.get(');
s = s.split('this._storage.set(').join('_storage.set(');
s = s.split('this._storage.remove(').join('_storage.remove(');
console.log('PATCH 3 OK: this._storage → _storage');

fs.writeFileSync(f, s);
console.log('PATCHES STORAGE FIX OK');
