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

    logsRecentes: (state) => state.logs.slice(0, 50)
  },

  actions: {
    async registrarLog(acao, detalhe = '') {
      const agora = Date.now()
      const hoje = new Date().toISOString().slice(0, 10)

      // Pegar usuário do localStorage (se disponível)
      let userId = 'sistema'
      let userNome = 'Sistema'
      try {
        const sess = localStorage.getItem('tasukete_sess')
        if (sess) {
          const user = JSON.parse(sess)
          userId = user.id || userId
          userNome = user.nome || userNome
        }
      } catch {}

      const log = {
        id: 'log_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        user_nome: userNome,
        acao,
        detalhe,
        ts: agora,
        dia: hoje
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
