import { defineStore } from 'pinia'

export const usePedidosStore = defineStore('pedidos', {
  state: () => ({
    pedidos: [],
    pedidosAtivos: [],
    prioridadeHoje: null
  }),

  getters: {
    totalPendentes: (state) => state.pedidos.filter(p => p.status === 'ativo').length,

    pedidosPorPrioridade: (state) => {
      const prioridades = { alta: 3, media: 2, baixa: 1 }
      return [...state.pedidos].sort((a, b) => 
        (prioridades[b.prioridade] || 0) - (prioridades[a.prioridade] || 0)
      )
    },

    temPrioridadeAlta: (state) => state.pedidos.some(p => 
      p.prioridade === 'alta' && p.status === 'ativo'
    )
  },

  actions: {
    // Criar pedido (só supervisor/owner/admin)
    async criarPedido(dados) {
      const pedido = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        titulo: dados.titulo,
        descricao: dados.descricao || '',
        prioridade: dados.prioridade || 'media', // alta, media, baixa
        tipo: dados.tipo || 'tarefa', // tarefa, prioridade, aviso, pedido
        criadoPor: dados.criadoPor,
        criadoPorNome: dados.criadoPorNome,
        paraUsuarioId: dados.paraUsuarioId || null, // null = todos
        paraTurno: dados.paraTurno || null, // matutino, vespertino, noturno
        data: new Date().toISOString().slice(0, 10),
        prazo: dados.prazo || null,
        status: 'ativo', // ativo, concluido, cancelado
        confirmacoes: [], // quem confirmou "OKAY"
        criadoEm: Date.now(),
        atualizadoEm: Date.now()
      }

      await this.salvarPedido(pedido)
      this.pedidos.unshift(pedido)

      return pedido
    },

    async salvarPedido(pedido) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('pedidos')) {
            db.close()
            const newRequest = indexedDB.open('tasukete', 9)
            newRequest.onupgradeneeded = (e) => {
              e.target.result.createObjectStore('pedidos', { keyPath: 'id' })
            }
            newRequest.onsuccess = (e) => {
              const db = e.target.result
              const tx = db.transaction('pedidos', 'readwrite')
              const store = tx.objectStore('pedidos')
              const put = store.put(pedido)
              put.onsuccess = () => resolve(put.result)
              put.onerror = () => reject(put.error)
            }
          } else {
            const tx = db.transaction('pedidos', 'readwrite')
            const store = tx.objectStore('pedidos')
            const put = store.put(pedido)
            put.onsuccess = () => resolve(put.result)
            put.onerror = () => reject(put.error)
          }
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Carregar pedidos
    async carregarPedidos(usuarioId = null, turno = null) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('pedidos')) {
            resolve([])
            return
          }

          const tx = db.transaction('pedidos', 'readonly')
          const store = tx.objectStore('pedidos')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            let pedidos = getAll.result

            // Filtrar por usuário se especificado
            if (usuarioId) {
              pedidos = pedidos.filter(p => 
                !p.paraUsuarioId || p.paraUsuarioId === usuarioId
              )
            }

            // Filtrar por turno se especificado
            if (turno) {
              pedidos = pedidos.filter(p => 
                !p.paraTurno || p.paraTurno === turno
              )
            }

            this.pedidos = pedidos.sort((a, b) => b.criadoEm - a.criadoEm)
            this.pedidosAtivos = pedidos.filter(p => p.status === 'ativo')

            // Definir prioridade de hoje
            const prioridadeAlta = this.pedidosAtivos.find(p => p.prioridade === 'alta')
            this.prioridadeHoje = prioridadeAlta || this.pedidosAtivos[0] || null

            resolve(pedidos)
          }
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Confirmar pedido (funcionário clica "OKAY")
    async confirmarPedido(pedidoId, usuarioId, usuarioNome) {
      const pedido = this.pedidos.find(p => p.id === pedidoId)
      if (!pedido) return false

      // Verificar se já confirmou
      if (pedido.confirmacoes.some(c => c.usuarioId === usuarioId)) {
        return false // Já confirmou
      }

      // Adicionar confirmação
      pedido.confirmacoes.push({
        usuarioId,
        usuarioNome,
        confirmadoEm: Date.now()
      })

      pedido.atualizadoEm = Date.now()

      await this.salvarPedido(pedido)

      return true
    },

    // Concluir pedido
    async concluirPedido(pedidoId, usuarioId) {
      const pedido = this.pedidos.find(p => p.id === pedidoId)
      if (!pedido) return false

      pedido.status = 'concluido'
      pedido.concluidoPor = usuarioId
      pedido.concluidoEm = Date.now()
      pedido.atualizadoEm = Date.now()

      await this.salvarPedido(pedido)

      return true
    },

    // Cancelar pedido
    async cancelarPedido(pedidoId, usuarioId) {
      const pedido = this.pedidos.find(p => p.id === pedidoId)
      if (!pedido) return false

      pedido.status = 'cancelado'
      pedido.canceladoPor = usuarioId
      pedido.canceladoEm = Date.now()
      pedido.atualizadoEm = Date.now()

      await this.salvarPedido(pedido)

      return true
    },

    // Verificar se usuário confirmou
    usuarioConfirmou(pedidoId, usuarioId) {
      const pedido = this.pedidos.find(p => p.id === pedidoId)
      if (!pedido) return false

      return pedido.confirmacoes.some(c => c.usuarioId === usuarioId)
    },

    // Contar confirmações
    contarConfirmacoes(pedidoId) {
      const pedido = this.pedidos.find(p => p.id === pedidoId)
      if (!pedido) return 0

      return pedido.confirmacoes.length
    }
  }
})
