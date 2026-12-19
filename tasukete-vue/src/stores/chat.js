import { defineStore } from 'pinia'

export const useChatStore = defineStore('chat', {
  state: () => ({
    mensagens: [],
    conversas: [],
    conversaAtiva: null,
    naoLidas: 0,
    socket: null
  }),

  getters: {
    totalNaoLidas: (state) => state.naoLidas,

    mensagensConversaAtiva: (state) => {
      if (!state.conversaAtiva) return []
      return state.mensagens.filter(m => 
        m.conversaId === state.conversaAtiva.id
      ).sort((a, b) => a.ts - b.ts)
    }
  },

  actions: {
    // Inicializar Socket.io
    inicializarSocket(userId) {
      // Por enquanto, simular com localStorage
      // Quando tiver backend, conectar no Socket.io
      console.log('Socket inicializado para:', userId)
    },

    // Enviar mensagem
    async enviarMensagem(conversaId, texto, remetenteId, remetenteNome) {
      const mensagem = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        conversaId,
        remetenteId,
        remetenteNome,
        texto,
        tipo: 'texto',
        ts: Date.now(),
        lido: false,
        lidoPor: null
      }

      // Salvar no IndexedDB
      await this.salvarMensagem(mensagem)

      // Atualizar state
      this.mensagens.push(mensagem)

      return mensagem
    },

    async salvarMensagem(mensagem) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          // Criar store se não existir
          if (!db.objectStoreNames.contains('chat_mensagens')) {
            db.close()
            const newRequest = indexedDB.open('tasukete', 9)
            newRequest.onupgradeneeded = (e) => {
              e.target.result.createObjectStore('chat_mensagens', { keyPath: 'id' })
            }
            newRequest.onsuccess = (e) => {
              const db = e.target.result
              const tx = db.transaction('chat_mensagens', 'readwrite')
              const store = tx.objectStore('chat_mensagens')
              const put = store.put(mensagem)
              put.onsuccess = () => resolve(put.result)
              put.onerror = () => reject(put.error)
            }
          } else {
            const tx = db.transaction('chat_mensagens', 'readwrite')
            const store = tx.objectStore('chat_mensagens')
            const put = store.put(mensagem)
            put.onsuccess = () => resolve(put.result)
            put.onerror = () => reject(put.error)
          }
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Carregar mensagens
    async carregarMensagens(conversaId) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('chat_mensagens')) {
            resolve([])
            return
          }

          const tx = db.transaction('chat_mensagens', 'readonly')
          const store = tx.objectStore('chat_mensagens')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            const mensagens = getAll.result.filter(m => m.conversaId === conversaId)
            this.mensagens = mensagens
            resolve(mensagens)
          }
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Marcar como lida
    async marcarComoLida(mensagemId, usuarioId) {
      const mensagem = this.mensagens.find(m => m.id === mensagemId)
      if (mensagem) {
        mensagem.lido = true
        mensagem.lidoPor = usuarioId
        await this.salvarMensagem(mensagem)
      }
    },

    // Criar conversa
    async criarConversa(tipo, participantes, nome = null) {
      const conversa = {
        id: Date.now() + '-conv',
        tipo, // 'grupo' ou 'direto'
        participantes,
        nome: nome || participantes.map(p => p.nome).join(', '),
        criadoEm: Date.now(),
        ultimaMensagem: null
      }

      await this.salvarConversa(conversa)
      this.conversas.push(conversa)

      return conversa
    },

    async salvarConversa(conversa) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('chat_conversas')) {
            db.close()
            const newRequest = indexedDB.open('tasukete', 9)
            newRequest.onupgradeneeded = (e) => {
              e.target.result.createObjectStore('chat_conversas', { keyPath: 'id' })
            }
            newRequest.onsuccess = (e) => {
              const db = e.target.result
              const tx = db.transaction('chat_conversas', 'readwrite')
              const store = tx.objectStore('chat_conversas')
              const put = store.put(conversa)
              put.onsuccess = () => resolve(put.result)
              put.onerror = () => reject(put.error)
            }
          } else {
            const tx = db.transaction('chat_conversas', 'readwrite')
            const store = tx.objectStore('chat_conversas')
            const put = store.put(conversa)
            put.onsuccess = () => resolve(put.result)
            put.onerror = () => reject(put.error)
          }
        }
        request.onerror = () => reject(request.error)
      })
    },

    // Carregar conversas
    async carregarConversas(usuarioId) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('chat_conversas')) {
            resolve([])
            return
          }

          const tx = db.transaction('chat_conversas', 'readonly')
          const store = tx.objectStore('chat_conversas')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            const conversas = getAll.result.filter(c =>
              c.participantes.some(p => p.id === usuarioId)
            )
            this.conversas = conversas
            resolve(conversas)
          }
          getAll.onerror = () => reject(getAll.error)
        }
        request.onerror = () => reject(request.error)
      })
    }
  }
})
