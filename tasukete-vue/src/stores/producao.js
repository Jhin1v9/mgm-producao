import { defineStore } from 'pinia'

export const useProducaoStore = defineStore('producao', {
  state: () => ({
    registros: [],
    contadores: {
      boa: 0,
      defeito: 0,
      retrabalho: 0,
      parada: 0
    },
    producaoHoje: 0,
    meta: 200,
    pecaSelecionada: null,
    robo: 'MGM-1',
    mesa: 'G1'
  }),

  getters: {
    totalRegistros: (state) => state.registros.length,

    totalBoas: (state) => state.contadores.boa,

    metaPercentual: (state) => {
      if (!state.meta) return 0
      return Math.min(100, Math.round((state.producaoHoje / state.meta) * 100))
    },

    metaAtingida: (state) => state.producaoHoje >= state.meta,

    ritmo: (state) => {
      // Calcular peças por hora baseado nos registros de hoje
      const hoje = new Date().toISOString().slice(0, 10)
      const registrosHoje = state.registros.filter(r => 
        r.dia === hoje && r.tipo === 'boa'
      )

      if (registrosHoje.length === 0) return 0

      // Calcular tempo produtivo (simplificado)
      const agora = new Date()
      const inicioTurno = new Date()
      inicioTurno.setHours(6, 0, 0, 0) // 6h do turno matutino

      const horasProdutivas = (agora - inicioTurno) / (1000 * 60 * 60)

      return horasProdutivas > 0 ? (registrosHoje.length / horasProdutivas).toFixed(1) : 0
    }
  },

  actions: {
    async registrar(tipo, dados = {}) {
      const registro = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        tipo,
        pecaId: this.pecaSelecionada?.id || null,
        pecaNome: this.pecaSelecionada?.nome || '',
        robo: this.robo,
        mesa: this.mesa,
        turno: this.getTurnoAtual(),
        dia: new Date().toISOString().slice(0, 10),
        ts: Date.now(),
        userId: dados.userId,
        userNome: dados.userNome,
        foto: dados.foto || null,
        motivo: dados.motivo || null,
        comentario: dados.comentario || '',
        ponto: dados.ponto || null,
        sync: 'pendente'
      }

      // Atualizar contadores
      this.contadores[tipo]++
      if (tipo === 'boa') {
        this.producaoHoje++
      }

      // Salvar no IndexedDB
      await this.salvarRegistro(registro)

      // Adicionar à lista local
      this.registros.unshift(registro)

      return registro
    },

    async salvarRegistro(registro) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('registros', 'readwrite')
          const store = tx.objectStore('registros')
          const put = store.put(registro)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    async carregarRegistrosHoje() {
      const hoje = new Date().toISOString().slice(0, 10)

      // Timeout de segurança: nunca travar mais de 3s
      return Promise.race([
        new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('registros', 'readonly')
          const store = tx.objectStore('registros')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            const registros = getAll.result.filter(r => r.dia === hoje)

            // Atualizar state
            this.registros = registros.sort((a, b) => b.ts - a.ts)
            this.producaoHoje = registros.filter(r => r.tipo === 'boa').length

            // Atualizar contadores
            this.contadores = {
              boa: registros.filter(r => r.tipo === 'boa').length,
              defeito: registros.filter(r => r.tipo === 'defeito').length,
              retrabalho: registros.filter(r => r.tipo === 'retrabalho').length,
              parada: registros.filter(r => r.tipo === 'parada').length
            }

            resolve(registros)
          }
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout IndexedDB')), 3000))
      ]).catch(e => {
        console.log('[PROD] IndexedDB falhou/timeout:', e.message)
        return { registros: [], producaoHoje: 0 }
      })
    },

    getTurnoAtual() {
      const h = new Date().getHours()
      if (h >= 6 && h < 14) return 'matutino'
      if (h >= 14 && h < 22) return 'vespertino'
      return 'noturno'
    },

    // Selecionar peça/robo/mesa
    selecionarPeca(peca) {
      this.pecaSelecionada = peca
    },

    selecionarRobo(robo) {
      this.robo = robo
    },

    selecionarMesa(mesa) {
      this.mesa = mesa
    },

    // Exportar CSV
    exportarCSV() {
      let csv = 'Data;Hora;Turno;Usuario;Robo;Mesa;Peca;Tipo;Motivo;Comentario\n'

      this.registros.forEach(r => {
        const data = new Date(r.ts).toLocaleDateString('pt-BR')
        const hora = new Date(r.ts).toLocaleTimeString('pt-BR')
        csv += `${data};${hora};${r.turno};${r.userNome};${r.robo};${r.mesa};${r.pecaNome};${r.tipo};${r.motivo || ''};${r.comentario || ''}\n`
      })

      // Download
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `producao-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()

      return csv
    }
  }
})
