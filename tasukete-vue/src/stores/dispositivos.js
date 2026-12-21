import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

// ===== TIMEOUT GLOBAL PRA QUERIES — rede ruim não pode pendurar o login =====
const withTimeout = (promise, ms = 8000, label = 'query') => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout: ' + label + ' demorou mais de ' + ms / 1000 + 's')), ms)
    )
  ])
}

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

    // ===== FUNÇÕES AUXILIARES PRO LOGIN =====

    async coletarInfoDispositivo() {
      console.log('[DISP] Coletando info do dispositivo...')

      // Log no Supabase
      try {
        await supabase.from('logs_atividade').insert({
          id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
          user_id: 'sistema',
          user_nome: 'DEBUG',
          acao: 'disp_coletar_info',
          detalhe: 'Iniciando coleta',
          categoria: 'sistema',
          ts: Date.now(),
          dia: new Date().toISOString().slice(0, 10)
        })
      } catch(e) {}

      // Coletar info do dispositivo atual
      const fingerprint = await this._gerarFingerprint()
      const ip = await this._getIP()
      const hardware = navigator.userAgent.split(')').pop()?.split('(')[0]?.trim() || 'Dispositivo'

      return { fingerprint, ip, hardware }
    },

    async verificarAutorizacao(userId, fingerprint) {
      console.log('[DISP] Verificando autorização:', userId, fingerprint)

      // Log no Supabase
      try {
        await supabase.from('logs_atividade').insert({
          id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
          user_id: userId,
          user_nome: 'DEBUG',
          acao: 'disp_verificar_autorizacao',
          detalhe: 'Fingerprint: ' + (fingerprint || 'N/A'),
          categoria: 'sistema',
          ts: Date.now(),
          dia: new Date().toISOString().slice(0, 10)
        })
      } catch(e) {}

      if (!useSupabase) return { autorizado: true }

      try {
        // Primeiro tenta com fingerprint exato
        let { data, error } = await withTimeout(supabase
          .from('dispositivos')
          .select('*')
          .eq('user_id', userId)
          .eq('fingerprint', fingerprint)
          .eq('status', 'autorizado')
          .single(), 8000, 'verificar fingerprint')

        if (data) return { autorizado: true, dispositivo: data }

        // Se não achou, tenta qualquer dispositivo autorizado do usuário
        const { data: anyDisp } = await withTimeout(supabase
          .from('dispositivos')
          .select('*')
          .eq('user_id', userId)
          .eq('status', 'autorizado')
          .limit(1), 8000, 'verificar disp autorizado')

        if (anyDisp && anyDisp.length > 0) {
          return { autorizado: true, dispositivo: anyDisp[0] }
        }

        return { autorizado: false }
      } catch (e) {
        return { autorizado: false, erro: e.message }
      }
    },

    async autorizarDispositivo(userId, dados) {
      if (!useSupabase) return { success: true }

      try {
        const disp = {
          id: crypto.randomUUID(),
          user_id: userId,
          fingerprint: dados.fingerprint,
          ip: dados.ip,
          hardware: dados.hardware,
          nome: dados.nome || 'Dispositivo',
          status: 'autorizado',
          criado_em: Date.now(),
          autorizado_em: Date.now()
        }

        const { error } = await withTimeout(supabase.from('dispositivos').insert(disp), 8000, 'autorizar dispositivo')
        if (error) throw error

        this.dispositivos.unshift(disp)
        return { success: true, dispositivo: disp }
      } catch (e) {
        return { success: false, error: e.message }
      }
    },

    async registrarAcesso(dispositivoId) {
      if (!useSupabase) return

      try {
        await withTimeout(supabase
          .from('dispositivos')
          .update({ ultimo_acesso: Date.now() })
          .eq('id', dispositivoId), 5000, 'registrar acesso').catch(() => {})
      } catch (e) {
        console.log('[DISP] Erro ao registrar acesso:', e.message)
      }
    },

    async solicitarAutorizacao(userId, dados) {
      if (!useSupabase) return { success: true }

      try {
        const sol = {
          id: crypto.randomUUID(),
          user_id: userId,
          tipo: 'novo',
          fingerprint: dados.fingerprint,
          ip: dados.ip,
          hardware: dados.hardware,
          mensagem: dados.mensagem || null,
          status: 'pendente',
          criado_em: Date.now()
        }

        const { error } = await supabase.from('solicitacoes_dispositivo').insert(sol)
        if (error) throw error

        this.solicitacoes.unshift(sol)
        return { success: true, solicitacao: sol }
      } catch (e) {
        return { success: false, error: e.message }
      }
    },

    // ===== HELPERS PRIVADOS =====

    async _gerarFingerprint() {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      ctx.textBaseline = 'top'
      ctx.font = '14px Arial'
      ctx.fillText('tasukete', 2, 2)

      const data = [
        navigator.userAgent,
        navigator.language,
        screen.width + 'x' + screen.height,
        screen.colorDepth,
        new Date().getTimezoneOffset(),
        canvas.toDataURL()
      ].join('|')

      let hash = 0
      for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash & hash
      }
      return 'fp_' + Math.abs(hash).toString(36)
    },

    async _getIP() {
      // Timeout de 3s — se a rede estiver ruim, não pendura o login
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 3000)
        const res = await fetch('https://api.ipify.org?format=json', { signal: controller.signal })
        clearTimeout(timeout)
        const data = await res.json()
        return data.ip
      } catch {
        return 'unknown'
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
