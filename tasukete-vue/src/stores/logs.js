import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useLogsStore = defineStore('logs', {
  state: () => ({
    logs: [],
    carregando: false
  }),

  getters: {
    logsHoje: (state) => {
      const hoje = new Date().toISOString().slice(0, 10)
      return state.logs.filter(l => l.dia === hoje)
    },

    // Logs de TRABALHO (produção)
    logsTrabalho: (state) => {
      const hoje = new Date().toISOString().slice(0, 10)
      return state.logs.filter(l => 
        l.dia === hoje && 
        l.categoria === 'trabalho'
      )
    },

    // Logs de SISTEMA (técnico)
    logsSistema: (state) => {
      const hoje = new Date().toISOString().slice(0, 10)
      return state.logs.filter(l => 
        l.dia === hoje && 
        l.categoria === 'sistema'
      )
    },

    logsRecentes: (state) => state.logs.slice(0, 50)
  },

  actions: {
    // Registrar log de TRABALHO (produção)
    async registrarLogTrabalho(acao, detalhe = '', extra = {}) {
      return this._registrarLog(acao, detalhe, 'trabalho', extra)
    },

    // Registrar log de SISTEMA (técnico)
    async registrarLogSistema(acao, detalhe = '', extra = {}) {
      return this._registrarLog(acao, detalhe, 'sistema', extra)
    },

    // Método interno
    async _registrarLog(acao, detalhe, categoria, extra = {}) {
      const agora = Date.now()
      const hoje = new Date().toISOString().slice(0, 10)

      // Pegar usuário do localStorage
      let userId = 'sistema'
      let userNome = 'Sistema'
      let userRole = 'sistema'
      try {
        const sess = localStorage.getItem('tasukete_sess')
        if (sess) {
          const user = JSON.parse(sess)
          userId = user.id || userId
          userNome = user.nome || userNome
          userRole = user.role || userRole
        }
      } catch {}

      // Pegar info do dispositivo
      const deviceInfo = this._getDeviceInfo()

      const log = {
        id: 'log_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        user_nome: userNome,
        user_role: userRole,
        acao,
        detalhe,
        categoria, // 'trabalho' ou 'sistema'
        device_nome: deviceInfo.nome,
        device_ip: deviceInfo.ip,
        device_fingerprint: deviceInfo.fingerprint?.slice(0, 16),
        ts: agora,
        dia: hoje,
        hora: new Date(agora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        ...extra
      }

      // Salvar local
      this.logs.unshift(log)

      // Salvar no Supabase
      if (useSupabase) {
        try {
          await supabase.from('logs_atividade').insert(log)
        } catch (e) {
          console.log('[LOGS] Erro:', e.message)
        }
      }

      return log
    },

    // Info do dispositivo atual
    _getDeviceInfo() {
      try {
        const disp = localStorage.getItem('tasukete_device')
        if (disp) return JSON.parse(disp)
      } catch {}

      return {
        nome: 'Dispositivo desconhecido',
        ip: 'unknown',
        fingerprint: 'unknown'
      }
    },

    // Registrar log simples (compatibilidade)
    async registrarLog(acao, detalhe = '') {
      return this.registrarLogSistema(acao, detalhe)
    },

    async carregarLogs() {
      this.carregando = true

      if (!useSupabase) {
        this.carregando = false
        return
      }

      try {
        const { data, error } = await supabase
          .from('logs_atividade')
          .select('*')
          .order('ts', { ascending: false })
          .limit(100)

        if (error) throw error
        this.logs = data || []
      } catch (e) {
        console.error('[LOGS] Erro ao carregar:', e.message)
      } finally {
        this.carregando = false
      }
    }
  }
})
