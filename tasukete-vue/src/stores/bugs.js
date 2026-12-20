import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useBugsStore = defineStore('bugs', {
  state: () => ({
    bugs: [],
    sugestoes: [],
    carregando: false
  }),

  getters: {
    bugsAbertos: (state) => state.bugs.filter(b => b.status === 'aberto'),
    bugsEmAnalise: (state) => state.bugs.filter(b => b.status === 'em_analise'),
    bugsResolvidos: (state) => state.bugs.filter(b => b.status === 'resolvido'),

    sugestoesAbertas: (state) => state.sugestoes.filter(s => s.status === 'aberto'),
    sugestoesAprovadas: (state) => state.sugestoes.filter(s => s.status === 'aprovado'),
    sugestoesImplementadas: (state) => state.sugestoes.filter(s => s.status === 'implementado'),

    totalAbertos: (state) => 
      state.bugs.filter(b => b.status === 'aberto').length +
      state.sugestoes.filter(s => s.status === 'aberto').length
  },

  actions: {
    // Reportar bug
    async reportarBug(dados) {
      const agora = Date.now()

      // Pegar usuário
      let userId = 'anon', userNome = 'Anônimo', userRole = 'operario'
      try {
        const sess = localStorage.getItem('tasukete_sess')
        if (sess) {
          const user = JSON.parse(sess)
          userId = user.id
          userNome = user.nome
          userRole = user.role
        }
      } catch {}

      const bug = {
        id: 'bug_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        user_nome: userNome,
        user_role: userRole,
        tipo: 'bug',
        titulo: dados.titulo,
        onde: dados.onde,
        oque_aconteceu: dados.oqueAconteceu,
        oque_deveria: dados.oqueDeveria,
        screenshot: dados.screenshot || null,
        status: 'aberto',
        prioridade: dados.prioridade || 'media',
        criado_em: agora,
        device_nome: dados.deviceNome || 'unknown'
      }

      this.bugs.unshift(bug)

      if (useSupabase) {
        try {
          await supabase.from('bugs_reportados').insert(bug)
        } catch (e) {
          console.log('[BUGS] Erro:', e.message)
        }
      }

      return bug
    },

    // Sugerir melhoria
    async sugerirMelhoria(dados) {
      const agora = Date.now()

      let userId = 'anon', userNome = 'Anônimo', userRole = 'operario'
      try {
        const sess = localStorage.getItem('tasukete_sess')
        if (sess) {
          const user = JSON.parse(sess)
          userId = user.id
          userNome = user.nome
          userRole = user.role
        }
      } catch {}

      const sugestao = {
        id: 'sug_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        user_nome: userNome,
        user_role: userRole,
        titulo: dados.titulo,
        descricao: dados.descricao,
        categoria: dados.categoria || 'outro',
        status: 'aberto',
        votos: 0,
        criado_em: agora,
        device_nome: dados.deviceNome || 'unknown'
      }

      this.sugestoes.unshift(sugestao)

      if (useSupabase) {
        try {
          await supabase.from('sugestoes_melhoria').insert(sugestao)
        } catch (e) {
          console.log('[BUGS] Erro:', e.message)
        }
      }

      return sugestao
    },

    // Carregar bugs e sugestões
    async carregarTudo() {
      this.carregando = true

      if (!useSupabase) {
        this.carregando = false
        return
      }

      try {
        const [bugsRes, sugestoesRes] = await Promise.all([
          supabase.from('bugs_reportados').select('*').order('criado_em', { ascending: false }).limit(50),
          supabase.from('sugestoes_melhoria').select('*').order('criado_em', { ascending: false }).limit(50)
        ])

        if (bugsRes.data) this.bugs = bugsRes.data
        if (sugestoesRes.data) this.sugestoes = sugestoesRes.data
      } catch (e) {
        console.error('[BUGS] Erro ao carregar:', e.message)
      } finally {
        this.carregando = false
      }
    },

    // Atualizar status (admin)
    async atualizarStatusBug(bugId, status, adminResposta = '') {
      const bug = this.bugs.find(b => b.id === bugId)
      if (!bug) return

      bug.status = status
      bug.admin_resposta = adminResposta
      if (status === 'resolvido') bug.resolvido_em = Date.now()

      if (useSupabase) {
        try {
          await supabase.from('bugs_reportados').update({
            status,
            admin_resposta: adminResposta,
            resolvido_em: status === 'resolvido' ? Date.now() : null
          }).eq('id', bugId)
        } catch (e) {
          console.log('[BUGS] Erro:', e.message)
        }
      }
    },

    async atualizarStatusSugestao(sugestaoId, status, adminResposta = '') {
      const sug = this.sugestoes.find(s => s.id === sugestaoId)
      if (!sug) return

      sug.status = status
      sug.admin_resposta = adminResposta

      if (useSupabase) {
        try {
          await supabase.from('sugestoes_melhoria').update({
            status,
            admin_resposta: adminResposta
          }).eq('id', sugestaoId)
        } catch (e) {
          console.log('[BUGS] Erro:', e.message)
        }
      }
    },

    // Votar em sugestão
    async votarSugestao(sugestaoId) {
      const sug = this.sugestoes.find(s => s.id === sugestaoId)
      if (!sug) return

      sug.votos++

      if (useSupabase) {
        try {
          await supabase.from('sugestoes_melhoria').update({
            votos: sug.votos
          }).eq('id', sugestaoId)
        } catch (e) {
          console.log('[BUGS] Erro:', e.message)
        }
      }
    }
  }
})
