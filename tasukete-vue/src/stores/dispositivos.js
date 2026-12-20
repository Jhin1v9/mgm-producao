import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useDispositivosStore = defineStore('dispositivos', {
  state: () => ({
    dispositivos: [],
    solicitacoes: [],
    carregando: false,
    erro: null
  }),

  getters: {
    dispositivosAutorizados: (state) => 
      state.dispositivos.filter(d => d.status === 'autorizado'),

    dispositivosBloqueados: (state) => 
      state.dispositivos.filter(d => d.status === 'bloqueado'),

    dispositivosPendentes: (state) => 
      state.dispositivos.filter(d => d.status === 'pendente'),

    solicitacoesPendentes: (state) =>
      state.solicitacoes.filter(s => s.status === 'pendente'),

    totalPendentes: (state) =>
      state.solicitacoes.filter(s => s.status === 'pendente').length
  },

  actions: {
    async carregarDispositivos() {
      this.carregando = true
      this.erro = null

      if (!useSupabase) {
        this.carregando = false
        return
      }

      try {
        const { data, error } = await supabase
          .from('dispositivos')
          .select('*')
          .order('criado_em', { ascending: false })

        if (error) throw error
        this.dispositivos = data || []
      } catch (e) {
        this.erro = e.message
        console.error('[DISP] Erro ao carregar:', e.message)
      } finally {
        this.carregando = false
      }
    },

    async carregarSolicitacoes() {
      if (!useSupabase) return

      try {
        const { data, error } = await supabase
          .from('solicitacoes_dispositivo')
          .select('*')
          .order('criado_em', { ascending: false })

        if (error) throw error
        this.solicitacoes = data || []
      } catch (e) {
        console.error('[DISP] Erro ao carregar solicitações:', e.message)
      }
    },

    async carregarTudo() {
      await Promise.all([
        this.carregarDispositivos(),
        this.carregarSolicitacoes()
      ])
    },

    async bloquearDispositivo(dispositivoId, motivo) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        const { error } = await supabase
          .from('dispositivos')
          .update({
            status: 'bloqueado',
            bloqueado_em: Date.now(),
            motivo_bloqueio: motivo || 'Sem motivo informado'
          })
          .eq('id', dispositivoId)

        if (error) throw error

        // Atualizar local
        const disp = this.dispositivos.find(d => d.id === dispositivoId)
        if (disp) {
          disp.status = 'bloqueado'
          disp.bloqueado_em = Date.now()
          disp.motivo_bloqueio = motivo
        }

        return { success: true }
      } catch (e) {
        console.error('[DISP] Erro ao bloquear:', e.message)
        return { success: false, error: e.message }
      }
    },

    async desbloquearDispositivo(dispositivoId) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        const { error } = await supabase
          .from('dispositivos')
          .update({
            status: 'autorizado',
            autorizado_em: Date.now(),
            bloqueado_em: null,
            motivo_bloqueio: null
          })
          .eq('id', dispositivoId)

        if (error) throw error

        const disp = this.dispositivos.find(d => d.id === dispositivoId)
        if (disp) {
          disp.status = 'autorizado'
          disp.autorizado_em = Date.now()
          disp.bloqueado_em = null
          disp.motivo_bloqueio = null
        }

        return { success: true }
      } catch (e) {
        console.error('[DISP] Erro ao desbloquear:', e.message)
        return { success: false, error: e.message }
      }
    },

    async aceitarSolicitacao(solicitacaoId, mensagemAdmin) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        // 1. Buscar solicitação
        const sol = this.solicitacoes.find(s => s.id === solicitacaoId)
        if (!sol) return { success: false, error: 'Solicitação não encontrada' }

        // 2. Atualizar solicitação
        const { error: errorSol } = await supabase
          .from('solicitacoes_dispositivo')
          .update({
            status: 'aceito',
            admin_mensagem: mensagemAdmin || null,
            resolvido_em: Date.now()
          })
          .eq('id', solicitacaoId)

        if (errorSol) throw errorSol

        // 3. Se for novo dispositivo, criar e autorizar
        if (sol.tipo === 'novo' || sol.tipo === 'troca') {
          // Desativar dispositivos antigos do usuário
          await supabase
            .from('dispositivos')
            .update({ status: 'bloqueado', motivo_bloqueio: 'Substituído por novo dispositivo' })
            .eq('user_id', sol.user_id)
            .eq('status', 'autorizado')

          // Criar novo dispositivo autorizado
          const novoDisp = {
            id: 'disp_' + Date.now(),
            user_id: sol.user_id,
            fingerprint: sol.fingerprint,
            ip: sol.ip,
            hardware: sol.hardware,
            nome: sol.hardware?.split(',')[0] || 'Novo dispositivo',
            status: 'autorizado',
            criado_em: sol.criado_em,
            autorizado_em: Date.now()
          }

          const { error: errorDisp } = await supabase
            .from('dispositivos')
            .insert(novoDisp)

          if (errorDisp) throw errorDisp
        }

        // 4. Se for desbloqueio, desbloquear o dispositivo
        if (sol.tipo === 'desbloqueio' && sol.dispositivo_id) {
          await this.desbloquearDispositivo(sol.dispositivo_id)
        }

        // Atualizar local
        const solIndex = this.solicitacoes.findIndex(s => s.id === solicitacaoId)
        if (solIndex > -1) {
          this.solicitacoes[solIndex].status = 'aceito'
          this.solicitacoes[solIndex].admin_mensagem = mensagemAdmin
          this.solicitacoes[solIndex].resolvido_em = Date.now()
        }

        // Recarregar dispositivos
        await this.carregarDispositivos()

        return { success: true }
      } catch (e) {
        console.error('[DISP] Erro ao aceitar:', e.message)
        return { success: false, error: e.message }
      }
    },

    async recusarSolicitacao(solicitacaoId, mensagemAdmin) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        const { error } = await supabase
          .from('solicitacoes_dispositivo')
          .update({
            status: 'recusado',
            admin_mensagem: mensagemAdmin || 'Solicitação recusada',
            resolvido_em: Date.now()
          })
          .eq('id', solicitacaoId)

        if (error) throw error

        const solIndex = this.solicitacoes.findIndex(s => s.id === solicitacaoId)
        if (solIndex > -1) {
          this.solicitacoes[solIndex].status = 'recusado'
          this.solicitacoes[solIndex].admin_mensagem = mensagemAdmin
          this.solicitacoes[solIndex].resolvido_em = Date.now()
        }

        return { success: true }
      } catch (e) {
        console.error('[DISP] Erro ao recusar:', e.message)
        return { success: false, error: e.message }
      }
    },

    async criarSolicitacao(dados) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        const solicitacao = {
          id: 'sol_' + Date.now(),
          user_id: dados.userId,
          tipo: dados.tipo, // 'novo', 'desbloqueio', 'troca'
          dispositivo_id: dados.dispositivoId || null,
          fingerprint: dados.fingerprint,
          ip: dados.ip,
          hardware: dados.hardware,
          mensagem: dados.mensagem || null,
          status: 'pendente',
          criado_em: Date.now()
        }

        const { error } = await supabase
          .from('solicitacoes_dispositivo')
          .insert(solicitacao)

        if (error) throw error

        this.solicitacoes.unshift(solicitacao)
        return { success: true, solicitacao }
      } catch (e) {
        console.error('[DISP] Erro ao criar solicitação:', e.message)
        return { success: false, error: e.message }
      }
    },

    async removerDispositivo(dispositivoId) {
      if (!useSupabase) return { success: false, error: 'Sem conexão' }

      try {
        const { error } = await supabase
          .from('dispositivos')
          .delete()
          .eq('id', dispositivoId)

        if (error) throw error

        this.dispositivos = this.dispositivos.filter(d => d.id !== dispositivoId)
        return { success: true }
      } catch (e) {
        console.error('[DISP] Erro ao remover:', e.message)
        return { success: false, error: e.message }
      }
    }
  }
})
