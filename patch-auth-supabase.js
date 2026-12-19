
const fs = require('fs');
const file = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/auth.js';
let s = fs.readFileSync(file, 'utf8');

// Substituir o início do arquivo
const oldStart = `import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'`;

const newStart = `import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured, signInWithMatricula, fetchTable, insertRow } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()`;

if(s.includes(oldStart)){
  s = s.replace(oldStart, newStart);
  console.log('PATCH 1 OK: imports');
}

// Substituir a função login
const oldLogin = `async login(matricula) {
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

const newLogin = `async login(matricula) {
      // Normalizar matrícula
      const mat = String(matricula).replace(/^0+/, '').trim()

      // Tentar login via Supabase primeiro
      if (useSupabase) {
        try {
          const user = await signInWithMatricula(mat)
          if (user) {
            this.user = user
            this.sessao = { 
              userId: user.id, 
              ts: Date.now(),
              expires: Date.now() + 12 * 60 * 60 * 1000
            }
            localStorage.setItem('tasukete_sess', JSON.stringify(this.sessao))
            localStorage.setItem('tasukete_user', JSON.stringify(user))

            // Registrar log
            await this.registrarLog('login', user.nome + ' entrou no sistema', {
              userId: user.id,
              matricula: user.matricula
            })

            return user
          }
        } catch (e) {
          console.log('Supabase erro:', e.message)
          throw new Error('Matrícula não encontrada')
        }
      }

      // Fallback: Buscar no IndexedDB
      const usuarios = await this.getUsuarios()
      const user = usuarios.find(u => String(u.matricula).replace(/^0+/, '') === mat)`;

if(s.includes(oldLogin)){
  s = s.replace(oldLogin, newLogin);
  console.log('PATCH 2 OK: login com Supabase');
}

// Substituir getUsuarios pra usar Supabase
const oldGetUsuarios = `async getUsuarios() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 6)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('usuarios', 'readonly')
          const store = tx.objectStore('usuarios')
          const getAll = store.getAll()
          getAll.onsuccess = () => resolve(getAll.result)
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    }`;

const newGetUsuarios = `async getUsuarios() {
      // Tentar Supabase primeiro
      if (useSupabase) {
        try {
          const usuarios = await fetchTable('usuarios')
          return usuarios
        } catch (e) {
          console.log('Supabase erro, usando IndexedDB')
        }
      }

      // Fallback: IndexedDB
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 6)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('usuarios', 'readonly')
          const store = tx.objectStore('usuarios')
          const getAll = store.getAll()
          getAll.onsuccess = () => resolve(getAll.result)
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    }

    async registrarLog(tipo, descricao, dados = {}) {
      const log = {
        tipo,
        descricao,
        dados,
        user_id: this.user?.id,
        user_nome: this.user?.nome,
        created_at: new Date().toISOString()
      }

      if (useSupabase) {
        try {
          await insertRow('logs', log)
          return
        } catch (e) {
          console.log('Erro ao salvar log no Supabase')
        }
      }

      // Fallback: IndexedDB
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 6)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('logs', 'readwrite')
          const store = tx.objectStore('logs')
          const put = store.put(log)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
      })
    }`;

if(s.includes(oldGetUsuarios)){
  s = s.replace(oldGetUsuarios, newGetUsuarios);
  console.log('PATCH 3 OK: getUsuarios com Supabase');
}

// Substituir criarUsuarioPadrao pra usar Supabase
const oldCriarPadrao = `async criarUsuarioPadrao() {
      const usuarios = await this.getUsuarios()

      // Abner — Owner SUPREMO
      if (!usuarios.find(u => u.matricula === '0801')) {
        await this.salvarUsuario({
          id: Date.now() + '-abner',
          nome: 'Abner Gabriel',
          role: 'owner',
          nivel: 100,
          matricula: '0801',
          ativo: true,
          createdAt: Date.now()
        })
      }

      // Elias — Admin
      if (!usuarios.find(u => u.matricula === '2840')) {
        await this.salvarUsuario({
          id: Date.now() + '-elias',
          nome: 'Elias Israel Mendes',
          role: 'admin',
          nivel: 80,
          matricula: '2840',
          ativo: true,
          createdAt: Date.now()
        })
      }
    }`;

const newCriarPadrao = `async criarUsuarioPadrao() {
      const usuarios = await this.getUsuarios()

      // Abner — Owner SUPREMO
      if (!usuarios.find(u => u.matricula === '0801')) {
        const abner = {
          nome: 'Abner Gabriel',
          role: 'owner',
          nivel: 100,
          matricula: '0801',
          ativo: true,
          created_at: new Date().toISOString()
        }

        if (useSupabase) {
          try {
            await insertRow('usuarios', abner)
          } catch (e) {
            await this.salvarUsuario({ id: Date.now() + '-abner', ...abner, createdAt: Date.now() })
          }
        } else {
          await this.salvarUsuario({ id: Date.now() + '-abner', ...abner, createdAt: Date.now() })
        }
      }

      // Elias — Admin
      if (!usuarios.find(u => u.matricula === '2840')) {
        const elias = {
          nome: 'Elias Israel Mendes',
          role: 'admin',
          nivel: 80,
          matricula: '2840',
          ativo: true,
          created_at: new Date().toISOString()
        }

        if (useSupabase) {
          try {
            await insertRow('usuarios', elias)
          } catch (e) {
            await this.salvarUsuario({ id: Date.now() + '-elias', ...elias, createdAt: Date.now() })
          }
        } else {
          await this.salvarUsuario({ id: Date.now() + '-elias', ...elias, createdAt: Date.now() })
        }
      }
    }`;

if(s.includes(oldCriarPadrao)){
  s = s.replace(oldCriarPadrao, newCriarPadrao);
  console.log('PATCH 4 OK: criarUsuarioPadrao com Supabase');
}

fs.writeFileSync(file, s);
console.log('PATCH AUTH SUPABASE COMPLETO!');
