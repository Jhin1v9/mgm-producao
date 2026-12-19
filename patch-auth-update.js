
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(file, 'utf8');

// Adicionar import do axios
const oldStart = `import { defineStore } from 'pinia'`;
const newStart = `import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'`;

if(s.includes(oldStart)){
  s = s.replace(oldStart, newStart);
  console.log('PATCH 1 OK: imports');
}

// Adicionar método de login com API
const oldLogin = `async login(matricula) {
      // Normalizar matrícula
      const mat = String(matricula).replace(/^0+/, '').trim()

      // Buscar no IndexedDB
      const usuarios = await this.getUsuarios()
      const user = usuarios.find(u => String(u.matricula).replace(/^0+/, '') === mat)`;

const newLogin = `async login(matricula) {
      // Normalizar matrícula
      const mat = String(matricula).replace(/^0+/, '').trim()

      // Tentar login via API primeiro
      try {
        const response = await axios.post(API_URL + '/login', { matricula: mat })
        if (response.data.user) {
          this.user = response.data.user
          this.sessao = { 
            userId: this.user.id, 
            ts: Date.now(),
            expires: Date.now() + 12 * 60 * 60 * 1000
          }
          localStorage.setItem('tasukete_sess', JSON.stringify(this.sessao))
          localStorage.setItem('tasukete_user', JSON.stringify(this.user))
          return this.user
        }
      } catch (e) {
        console.log('API offline, usando IndexedDB')
      }

      // Fallback: Buscar no IndexedDB
      const usuarios = await this.getUsuarios()
      const user = usuarios.find(u => String(u.matricula).replace(/^0+/, '') === mat)`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('PATCH 2 OK: login com API');
}

fs.writeFileSync(file, s);
console.log('PATCH AUTH UPDATE COMPLETO!');
