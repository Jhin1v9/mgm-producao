import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    sessao: null,
    tentativasLogin: 0
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    isAdmin: (state) => state.user && ['owner', 'admin', 'supervisor'].includes(state.user.role),
    isOwner: (state) => state.user && state.user.role === 'owner',
    userNome: (state) => state.user ? state.user.nome.split(' ')[0] : '',
    userRole: (state) => state.user ? state.user.role : ''
  },

  actions: {
    async login(matricula) {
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
      const user = usuarios.find(u => String(u.matricula).replace(/^0+/, '') === mat)

      if (!user) {
        this.tentativasLogin++
        throw new Error('Matrícula não encontrada')
      }

      if (!user.ativo) {
        throw new Error('Usuário desativado')
      }

      // Login OK
      this.user = user
      this.sessao = { 
        userId: user.id, 
        ts: Date.now(),
        expires: Date.now() + 12 * 60 * 60 * 1000 // 12h
      }
      this.tentativasLogin = 0

      // Salvar no localStorage
      localStorage.setItem('tasukete_sess', JSON.stringify(this.sessao))
      localStorage.setItem('tasukete_user', JSON.stringify(user))

      return user
    },

    logout() {
      this.user = null
      this.sessao = null
      localStorage.removeItem('tasukete_sess')
      localStorage.removeItem('tasukete_user')
    },

    async checkSession() {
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
    },

    async getUsuarios() {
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
    },

    async criarUsuarioPadrao() {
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
    },

    async salvarUsuario(usuario) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 6)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('usuarios', 'readwrite')
          const store = tx.objectStore('usuarios')
          const put = store.put(usuario)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
        request.onerror = () => reject(request.error)
      })
    }
  }
})
