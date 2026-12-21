import { defineStore } from 'pinia'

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
}
import { supabase, isSupabaseConfigured, signInWithMatricula, fetchTable, insertRow } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

const withTimeout = (promise, ms = 8000, label = 'query') => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout: ' + label)), ms)
    )
  ])
}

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
      console.log('[AUTH] Login iniciado, matrícula:', matricula)

      // Log no Supabase pra debug remoto
      try {
        await supabase.from('logs_atividade').insert({
          id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
          user_id: 'sistema',
          user_nome: 'DEBUG',
          acao: 'login_tentativa',
          detalhe: 'Matrícula: ' + matricula,
          categoria: 'sistema',
          ts: Date.now(),
          dia: new Date().toISOString().slice(0, 10)
        })
      } catch(e) {}

      // Normalizar matrícula
      const mat = String(matricula).replace(/^0+/, '').trim()
      const matRaw = String(matricula).trim()

      // Verificar bloqueio por tentativas
      if (this.tentativasLogin >= 5) {
        throw new Error('Muitas tentativas. Aguarde 5 minutos.')
      }

      // Tentar login via Supabase primeiro (com matricula CRUA - signIn tenta 0801 e 801)
      if (useSupabase) {
        try {
          const user = await signInWithMatricula(matRaw)
          console.log('[AUTH] Usuário encontrado:', user?.nome, 'status:', user?.status)

          // Log no Supabase
          try {
            await supabase.from('logs_atividade').insert({
              id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
              user_id: user?.id || 'unknown',
              user_nome: user?.nome || 'Unknown',
              acao: 'login_usuario_encontrado',
              detalhe: 'Status: ' + (user?.status || 'N/A'),
              categoria: 'sistema',
              ts: Date.now(),
              dia: new Date().toISOString().slice(0, 10)
            })
          } catch(e) {}

          if (user) {

            this.user = user
            this.sessao = { 
              userId: user.id, 
              ts: Date.now(),
              expires: Date.now() + 12 * 60 * 60 * 1000
            }
            _storage.set('tasukete_sess', JSON.stringify(this.sessao))
            _storage.set('tasukete_user', JSON.stringify(user))

            // Registrar log (não bloqueia o login se falhar)
            try {
              await this.registrarLog('login', user.nome + ' entrou no sistema', {
                userId: user.id,
                matricula: user.matricula
              })
            } catch (logErr) {
              console.log('[AUTH] Falha ao registrar log (não crítico):', logErr.message)
            }

            return user
          }
        } catch (e) {
          console.log('Supabase erro:', e.message)
          throw new Error('Matrícula não encontrada')
        }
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
      _storage.remove('tasukete_sess')
      _storage.remove('tasukete_user')
    },

    async checkSession() {
      try {
        const sess = _storage.get('tasukete_sess')
        const user = _storage.get('tasukete_user')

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
    },

    async getUsuarios() {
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
        const request = indexedDB.open('tasukete', 9)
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
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('logs', 'readwrite')
          const store = tx.objectStore('logs')
          const put = store.put(log)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
      })
    },

    async criarUsuarioPadrao() {
      let usuarios = await this.getUsuarios()

      // Migracao: Elias 2840 -> 7741 (se existir usuario antigo)
      const eliasAntigo = usuarios.find(u => u.matricula === '2840' || u.matricula === 2840)
      if (eliasAntigo) {
        eliasAntigo.matricula = '7741'
        await this.salvarUsuario(eliasAntigo)
        usuarios = await this.getUsuarios()
        console.log('Elias migrado: 2840 -> 7741')
      }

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
      if (!usuarios.find(u => u.matricula === '7741')) {
        const elias = {
          nome: 'Elias Israel Mendes',
          role: 'admin',
          nivel: 80,
          matricula: '7741',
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
    },

    async salvarUsuario(usuario) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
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

