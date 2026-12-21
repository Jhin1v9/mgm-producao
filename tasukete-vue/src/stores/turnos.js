import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useTurnosStore = defineStore('turnos', {
  state: () => ({
    turnoAtual: null,
    turnoAberto: null,
    parceiros: [],
    usuariosAtivos: [],
    emIntervalo: false,
    intervaloInicio: null,
    intervalos: []
  }),

  getters: {
    turnoTipo: (state) => {
      const h = new Date().getHours()
      if (h >= 6 && h < 14) return 'matutino'
      if (h >= 14 && h < 22) return 'vespertino'
      return 'noturno'
    },

    temParceiro: (state) => state.parceiros.length > 0,

    parceiroPrincipal: (state) => state.parceiros[0] || null
  },

  actions: {
    // Inicializar turno ao fazer login
    async inicializarTurno(usuarioId) {
      try {
        // Buscar turno aberto
        this.turnoAtual = this.turnoTipo
        this.turnoAberto = await this.getTurnoAberto()

        // Se não existe, criar
        if (!this.turnoAberto) {
          this.turnoAberto = await this.criarTurno()
        }

        // Registrar usuário no turno
        await this.registrarUsuarioNoTurno(this.turnoAberto.id, usuarioId)

        // Detectar parceiros
        await this.detectarParceiros(this.turnoAberto.id, usuarioId)

        return this.turnoAberto
      } catch (e) {
        console.error('Erro ao inicializar turno:', e)
        throw e
      }
    },

    async sincronizarTurnoSupabase(turno) {
      if (!useSupabase) return
      try {
        const { error } = await supabase.from('turnos').upsert(turno, { onConflict: 'id' })
        if (error) console.log('[TURNOS] Supabase erro:', error.message)
      } catch (e) { console.log('[TURNOS] Sync falhou:', e.message) }
    },

    async getTurnoAberto() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('turnos')) {
            db.createObjectStore('turnos', { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains('turno_usuarios')) {
            db.createObjectStore('turno_usuarios', { keyPath: 'id' });
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result
          try {
            if (!db.objectStoreNames.contains('turnos')) {
              resolve(null); return
            }
            const tx = db.transaction('turnos', 'readonly')
            const store = tx.objectStore('turnos')
            const getAll = store.getAll()
            getAll.onsuccess = () => {
              const hoje = new Date().toISOString().slice(0, 10)
              const turno = getAll.result.find(t =>
                t.data === hoje &&
                t.tipo === this.turnoTipo &&
                t.status === 'aberto'
              )
              resolve(turno)
            }
            getAll.onerror = () => reject(getAll.error)
          } catch (err) {
            resolve(null)
          }
        }
        request.onerror = () => reject(request.error)
      })
    },

    async criarTurno() {
      const turno = {
        id: Date.now() + '-turno',
        data: new Date().toISOString().slice(0, 10),
        tipo: this.turnoTipo,
        inicio: Date.now(),
        fim: null,
        status: 'aberto',
        usuarios: []
      }

      await this.salvarTurno(turno)
      return turno
    },

    async salvarTurno(turno) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('turnos', 'readwrite')
          const store = tx.objectStore('turnos')
          const put = store.put(turno)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    async registrarUsuarioNoTurno(turnoId, usuarioId) {
      const registro = {
        id: Date.now() + '-reg',
        turno_id: turnoId,
        usuario_id: usuarioId,
        login_at: Date.now(),
        logout_at: null,
        status: 'ativo',
        intervalos: [],
        fim_turno_solicitado: false
      }

      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('turno_usuarios', 'readwrite')
          const store = tx.objectStore('turno_usuarios')
          const put = store.put(registro)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    async detectarParceiros(turnoId, usuarioAtualId) {
      // Buscar todos os usuários ativos no turno
      const usuarios = await this.getUsuariosAtivosNoTurno(turnoId)

      // Filtrar parceiros (todos exceto o atual)
      this.parceiros = usuarios.filter(u => u.id !== usuarioAtualId)
      this.usuariosAtivos = usuarios

      return this.parceiros
    },

    async getUsuariosAtivosNoTurno(turnoId) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = async (e) => {
          const db = e.target.result

          // Buscar registros do turno
          const tx1 = db.transaction('turno_usuarios', 'readonly')
          const store1 = tx1.objectStore('turno_usuarios')
          const getAll = store1.getAll()

          getAll.onsuccess = async () => {
            const registros = getAll.result.filter(r => 
              r.turno_id === turnoId && 
              r.status === 'ativo' && 
              !r.logout_at
            )

            // Buscar dados dos usuários
            const tx2 = db.transaction('usuarios', 'readonly')
            const store2 = tx2.objectStore('usuarios')
            const getUsuarios = store2.getAll()

            getUsuarios.onsuccess = () => {
              const usuarios = getUsuarios.result
              const ativos = registros.map(r => {
                const u = usuarios.find(x => x.id === r.usuario_id)
                return u ? { ...u, registro_id: r.id, login_at: r.login_at } : null
              }).filter(Boolean)

              resolve(ativos)
            }
          }
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Intervalo
    async iniciarIntervalo(usuarioId) {
      this.emIntervalo = true
      this.intervaloInicio = Date.now()

      // Atualizar registro no IndexedDB
      await this.atualizarStatusUsuario(usuarioId, 'intervalo')
    },

    async finalizarIntervalo(usuarioId) {
      const duracao = Math.round((Date.now() - this.intervaloInicio) / 60000)

      this.intervalos.push({
        inicio: this.intervaloInicio,
        fim: Date.now(),
        duracao
      })

      this.emIntervalo = false
      this.intervaloInicio = null

      await this.atualizarStatusUsuario(usuarioId, 'ativo')

      return duracao
    },

    async atualizarStatusUsuario(usuarioId, status) {
      // Implementar atualização no IndexedDB
      console.log('Atualizar status:', usuarioId, status)
    },

    // Fim de turno
    async solicitarFimTurno(turnoId, usuarioId) {
      // Marcar solicitação
      // Verificar se todos solicitaram
      // Se sim, encerrar turno
      console.log('Solicitar fim de turno:', turnoId, usuarioId)
    }
  }
})
