import { defineStore } from 'pinia'
import { useProducaoStore } from './producao'

export const useSetupStore = defineStore('setup', {
  state: () => ({
    setups: [], // Lista de setups registrados
    analises: {} // Cache de análises por setup
  }),

  getters: {
    setupsComAnalise: (state) => state.setups.map(s => ({
      ...s,
      analise: state.analises[s.id]
    })),

    totalSetups: (state) => state.setups.length,

    setupsQueValeram: (state) => {
      return Object.values(state.analises).filter(a => a?.veredito === 'valeu').length
    },

    setupsNeutros: (state) => {
      return Object.values(state.analises).filter(a => a?.veredito === 'neutro').length
    },

    setupsNaoValeram: (state) => {
      return Object.values(state.analises).filter(a => a?.veredito === 'nao_valeu').length
    },

    tempoTotalSetup: (state) => {
      return state.setups.reduce((sum, s) => sum + (s.duracao || 0), 0)
    }
  },

  actions: {
    // Registrar um novo setup (quando operário registra parada tipo "setup")
    registrarSetup(dados) {
      const setup = {
        id: 'setup_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
        inicio: dados.inicio,
        fim: dados.fim,
        duracao: dados.fim - dados.inicio,
        motivo: dados.motivo,
        robo: dados.robo,
        mesa: dados.mesa,
        user_id: dados.userId,
        user_nome: dados.userNome,
        peca_antes: dados.pecaAntes,
        ts: Date.now()
      }

      this.setups.unshift(setup)

      // Calcular análise imediatamente
      this.analisarSetup(setup.id)

      return setup
    },

    // Analisar setup: comparar qualidade antes vs depois (acumulativo)
    analisarSetup(setupId) {
      const producaoStore = useProducaoStore()
      const setup = this.setups.find(s => s.id === setupId)
      if (!setup) return null

      const todosRegistros = producaoStore.registros || []

      // ANTES: todo o turno antes do setup
      const inicioTurno = new Date(setup.inicio)
      inicioTurno.setHours(6, 0, 0, 0) // Assume turno 6h
      const antesRegs = todosRegistros.filter(r => 
        r.ts >= inicioTurno.getTime() && r.ts < setup.inicio && r.tipo !== 'parada'
      )

      // DEPOIS: todo o resto do turno + turnos seguintes até hoje
      const hoje = new Date().toISOString().slice(0, 10)
      const depoisRegs = todosRegistros.filter(r => 
        r.ts > setup.fim && r.dia <= hoje && r.tipo !== 'parada'
      )

      // Calcular qualidade de cada período
      const qualidadeAntes = this.calcularQualidade(antesRegs)
      const qualidadeDepois = this.calcularQualidade(depoisRegs)

      // Métricas detalhadas
      const metricasAntes = this.calcularMetricas(antesRegs)
      const metricasDepois = this.calcularMetricas(depoisRegs)

      // Melhoria percentual
      const melhoria = qualidadeDepois - qualidadeAntes

      // Veredito
      let veredito, cor, icone, mensagem
      if (melhoria >= 15) {
        veredito = 'valeu'
        cor = 'green'
        icone = '✅'
        mensagem = `VALEU A PENA! ${Math.round(setup.duracao / 60000)}min investidos. Qualidade: ${qualidadeAntes}% → ${qualidadeDepois}% (+${melhoria}%). Retrabalho caiu, peças saindo boas diretas.`
      } else if (melhoria >= -5) {
        veredito = 'neutro'
        cor = 'yellow'
        icone = '⚠️'
        mensagem = `NEUTRO. ${Math.round(setup.duracao / 60000)}min investidos. Qualidade: ${qualidadeAntes}% → ${qualidadeDepois}% (${melhoria >= 0 ? '+' : ''}${melhoria}%). Não mudou muito.`
      } else {
        veredito = 'nao_valeu'
        cor = 'red'
        icone = '❌'
        mensagem = `NÃO ADIANTOU. ${Math.round(setup.duracao / 60000)}min perdidos. Qualidade: ${qualidadeAntes}% → ${qualidadeDepois}% (${melhoria}%). Problema pode ser outro.`
      }

      const analise = {
        setupId,
        qualidadeAntes,
        qualidadeDepois,
        melhoria,
        veredito,
        cor,
        icone,
        mensagem,
        antes: metricasAntes,
        depois: metricasDepois,
        tempoInvestido: setup.duracao,
        tempoFormatado: Math.round(setup.duracao / 60000) + 'min',
        calculadoEm: Date.now()
      }

      this.analises[setupId] = analise
      return analise
    },

    // Calcular qualidade de um conjunto de registros
    calcularQualidade(regs) {
      if (regs.length === 0) return 100

      const boas = regs.filter(r => r.tipo === 'boa').length
      const defeitos = regs.filter(r => r.tipo === 'defeito').length
      const retrabalho = regs.filter(r => r.tipo === 'retrabalho').length

      // Qualidade = boas / total (retrabalho conta como meio defeito)
      const total = boas + defeitos + retrabalho
      if (total === 0) return 100

      return Math.round((boas / (total + retrabalho * 0.5)) * 100)
    },

    // Calcular métricas detalhadas
    calcularMetricas(regs) {
      return {
        total: regs.length,
        boas: regs.filter(r => r.tipo === 'boa').length,
        defeitos: regs.filter(r => r.tipo === 'defeito').length,
        retrabalhos: regs.filter(r => r.tipo === 'retrabalho').length,
        paradas: regs.filter(r => r.tipo === 'parada').length
      }
    },

    // Recalcular todas as análises (quando chegam novos dados)
    recalcularTodas() {
      this.setups.forEach(s => this.analisarSetup(s.id))
    },

    // Detectar setups automaticamente (paradas com motivo de setup/ajuste)
    detectarSetupsAutomaticos() {
      const producaoStore = useProducaoStore()
      const regs = producaoStore.registros || []

      // Buscar paradas que são de setup/ajuste
      const paradasSetup = regs.filter(r => 
        r.tipo === 'parada' && 
        (r.motivo?.includes('setup') || r.motivo?.includes('ajuste') || r.motivo?.includes('programa'))
      )

      // Criar setups a partir das paradas
      paradasSetup.forEach(parada => {
        // Verificar se já existe um setup pra essa parada
        const existe = this.setups.find(s => 
          Math.abs(s.inicio - parada.ts) < 60000 // Mesma parada (1min de tolerância)
        )

        if (!existe) {
          this.registrarSetup({
            inicio: parada.ts,
            fim: parada.ts + (10 * 60000), // Assume 10min se não tiver fim registrado
            motivo: parada.motivo,
            robo: parada.robo,
            mesa: parada.mesa,
            userId: parada.user_id,
            userNome: parada.user_nome
          })
        }
      })
    }
  }
})
