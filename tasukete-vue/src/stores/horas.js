import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

// Turnos fixos
const TURNOS = [
  { inicio: 6, fim: 14, nome: '6h-14h' },
  { inicio: 14, fim: 22, nome: '14h-22h' }
]

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export const useHorasStore = defineStore('horas', {
  state: () => ({
    registros: [],
    carregando: false
  }),

  getters: {
    registrosHoje: (state) => {
      const hoje = new Date().toISOString().slice(0, 10)
      return state.registros.filter(r => r.data === hoje)
    },

    totalHorasSemana: (state) => {
      const semanaAtras = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
      const regs = state.registros.filter(r => r.data >= semanaAtras)
      return {
        horas: regs.reduce((sum, r) => sum + (r.horas_completas || 0), 0),
        extras: regs.reduce((sum, r) => sum + (r.horas_extras || 0), 0)
      }
    },

    totalHorasMes: (state) => {
      const mesAtual = new Date().toISOString().slice(0, 7)
      const regs = state.registros.filter(r => r.data?.startsWith(mesAtual))
      return {
        horas: regs.reduce((sum, r) => sum + (r.horas_completas || 0), 0),
        extras: regs.reduce((sum, r) => sum + (r.horas_extras || 0), 0)
      }
    }
  },

  actions: {
    // Calcular turno baseado na hora de entrada
    calcularTurno(entradaReal) {
      const h = new Date(entradaReal).getHours()
      const turno = TURNOS.find(t => h >= t.inicio && h < t.fim) || TURNOS[0]

      // Entrada arredonda pro início do turno
      const entradaTurno = new Date(entradaReal)
      entradaTurno.setHours(turno.inicio, 0, 0, 0)

      return { turno, entradaTurno: entradaTurno.getTime() }
    },

    // Calcular horas (só hora completa, >8h = extra)
    calcularHoras(entradaTurno, saidaReal) {
      const saidaTurno = new Date(saidaReal)
      const turno = TURNOS.find(t => {
        const h = new Date(entradaTurno).getHours()
        return h >= t.inicio && h < t.fim
      }) || TURNOS[0]

      // Se saiu depois do fim do turno, arredonda pro fim
      if (saidaTurno.getHours() >= turno.fim) {
        saidaTurno.setHours(turno.fim, 0, 0, 0)
      }

      const diffMs = saidaTurno.getTime() - entradaTurno
      const horasCompletas = Math.floor(diffMs / (1000 * 60 * 60))
      const extras = Math.max(0, horasCompletas - 8)

      return { horasCompletas, extras, saidaTurno: saidaTurno.getTime() }
    },

    // Registrar entrada
    async registrarEntrada(userId, userNome) {
      const agora = Date.now()
      const hoje = new Date().toISOString().slice(0, 10)
      const { turno, entradaTurno } = this.calcularTurno(agora)
      const diaSemana = DIAS_SEMANA[new Date(agora).getDay()]

      const registro = {
        id: 'turno_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        user_nome: userNome,
        data: hoje,
        turno: turno.nome,
        entrada_real: agora,
        entrada_turno: entradaTurno,
        saida_real: null,
        saida_turno: null,
        horas_completas: 0,
        horas_extras: 0,
        dia_semana: diaSemana,
        status: 'aberto'
      }

      // Salvar local
      this.registros.unshift(registro)

      // Salvar no Supabase
      if (useSupabase) {
        try {
          await supabase.from('turnos_registro').insert(registro)
        } catch (e) {
          console.log('[HORAS] Erro ao registrar entrada:', e.message)
        }
      }

      return registro
    },

    // Registrar saída
    async registrarSaida(registroId) {
      const agora = Date.now()
      const registro = this.registros.find(r => r.id === registroId)
      if (!registro) return null

      const { horasCompletas, extras, saidaTurno } = this.calcularHoras(registro.entrada_turno, agora)

      registro.saida_real = agora
      registro.saida_turno = saidaTurno
      registro.horas_completas = horasCompletas
      registro.horas_extras = extras
      registro.status = 'fechado'

      if (useSupabase) {
        try {
          await supabase
            .from('turnos_registro')
            .update({
              saida_real: agora,
              saida_turno: saidaTurno,
              horas_completas: horasCompletas,
              horas_extras: extras,
              status: 'fechado'
            })
            .eq('id', registroId)
        } catch (e) {
          console.log('[HORAS] Erro ao registrar saída:', e.message)
        }
      }

      return registro
    },

    // Carregar registros
    async carregarRegistros() {
      this.carregando = true

      if (!useSupabase) {
        this.carregando = false
        return
      }

      try {
        const { data, error } = await supabase
          .from('turnos_registro')
          .select('*')
          .order('data', { ascending: false })
          .order('entrada_real', { ascending: false })
          .limit(200)

        if (error) throw error
        this.registros = data || []
      } catch (e) {
        console.error('[HORAS] Erro ao carregar:', e.message)
      } finally {
        this.carregando = false
      }
    },

    // Exportar folha de horas (CSV)
    exportarCSV(periodo = 'mes') {
      let regs = this.registros

      if (periodo === 'semana') {
        const semanaAtras = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
        regs = regs.filter(r => r.data >= semanaAtras)
      } else if (periodo === 'mes') {
        const mesAtual = new Date().toISOString().slice(0, 7)
        regs = regs.filter(r => r.data?.startsWith(mesAtual))
      }

      if (regs.length === 0) {
        alert('Sem registros no período')
        return
      }

      const header = 'Data,Dia,Turno,Entrada Real,Entrada Turno,Saída Real,Saída Turno,Horas,Extras\n'
      const rows = regs.map(r => {
        const fmt = (ts) => ts ? new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''
        return [
          r.data,
          r.dia_semana,
          r.turno,
          fmt(r.entrada_real),
          fmt(r.entrada_turno),
          fmt(r.saida_real),
          fmt(r.saida_turno),
          r.horas_completas + 'h',
          r.horas_extras + 'h'
        ].join(',')
      }).join('\n')

      const blob = new Blob([header + rows], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'folha_horas_' + periodo + '_' + new Date().toISOString().slice(0, 10) + '.csv'
      a.click()
      URL.revokeObjectURL(url)
    }
  }
})
