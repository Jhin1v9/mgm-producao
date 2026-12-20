import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured, insertRow } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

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
      return state.mensagens.filter(m => m.conversa_id === state.conversaAtiva.id).sort((a, b) => a.ts - b.ts)
    }
  },

  actions: {
    inicializarSocket(userId) {
      console.log('Socket inicializado para:', userId)
    },

    async enviarMensagem(conversaId, texto, remetenteId, remetenteNome) {
      const mensagem = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        conversa_id: conversaId,
        remetente_id: remetenteId,
        remetente_nome: remetenteNome,
        texto,
        tipo: 'texto',
        ts: Date.now(),
        lido: false,
        lido_por: null
      }

      try { await this.salvarMensagem(mensagem) } catch (e) { console.log('[CHAT] IDB erro:', e.message) }
      if (useSupabase) {
        try { await insertRow('chat_mensagens', mensagem) } catch (e) { console.log('[CHAT] Supabase erro:', e.message) }
      }

      this.mensagens.push(mensagem)
      return mensagem
    },

    async salvarMensagem(mensagem) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          if (!db.objectStoreNames.contains('chat_mensagens')) {
            db.close()
            const newRequest = indexedDB.open('tasukete', 9)
            newRequest.onupgradeneeded = (e) => { e.target.result.createObjectStore('chat_mensagens', { keyPath: 'id' }) }
            newRequest.onsuccess = (e) => {
              const db = e.target.result
              const tx = db.transaction('chat_mensagens', 'readwrite')
              const put = tx.objectStore('chat_mensagens').put(mensagem)
              put.onsuccess = () => resolve(put.result)
              put.onerror = () => reject(put.error)
            }
          } else {
            const tx = db.transaction('chat_mensagens', 'readwrite')
            const put = tx.objectStore('chat_mensagens').put(mensagem)
            put.onsuccess = () => resolve(put.result)
            put.onerror = () => reject(put.error)
          }
        }
        request.onerror = () => reject(request.error)
      })
    },

    async carregarConversas(usuarioId) {
      // Supabase primeiro
      if (useSupabase) {
        try {
          const { data, error } = await supabase
            .from('chat_conversas')
            .select('*')
            .order('atualizado_em', { ascending: false })
          if (!error && data) {
            this.conversas = data
            return data
          }
        } catch (e) { console.log('[CHAT] Supabase falhou:', e.message) }
      }
      // Fallback: conversas locais do IDB
      return new Promise((resolve) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          if (!db.objectStoreNames.contains('chat_conversas')) { resolve([]); return }
          const tx = db.transaction('chat_conversas', 'readonly')
          const getAll = tx.objectStore('chat_conversas').getAll()
          getAll.onsuccess = () => { this.conversas = getAll.result; resolve(getAll.result) }
          getAll.onerror = () => resolve([])
        }
        request.onerror = () => resolve([])
      })
    },

    async carregarMensagens(conversaId) {
      if (useSupabase) {
        try {
          const { data, error } = await supabase
            .from('chat_mensagens')
            .select('*')
            .eq('conversa_id', conversaId)
            .order('ts', { ascending: true })
          if (!error && data) {
            this.mensagens = data
            return data
          }
        } catch (e) { console.log('[CHAT] Supabase falhou:', e.message) }
      }
      // Fallback IDB
      return new Promise((resolve) => {
        const request = indexedDB.open('tasukete', 9)
        request.onsuccess = (e) => {
          const db = e.target.result
          if (!db.objectStoreNames.contains('chat_mensagens')) { resolve([]); return }
          const tx = db.transaction('chat_mensagens', 'readonly')
          const getAll = tx.objectStore('chat_mensagens').getAll()
          getAll.onsuccess = () => {
            const msgs = getAll.result.filter(m => m.conversa_id === conversaId || m.conversaId === conversaId)
            this.mensagens = msgs
            resolve(msgs)
          }
          getAll.onerror = () => resolve([])
        }
        request.onerror = () => resolve([])
      })
    },

    selecionarConversa(conversa) {
      this.conversaAtiva = conversa
    },

    async marcarLida(mensagemId) {
      const msg = this.mensagens.find(m => m.id === mensagemId)
      if (msg) { msg.lido = true }
      if (useSupabase) {
        try { await supabase.from('chat_mensagens').update({ lido: true }).eq('id', mensagemId) } catch (e) {}
      }
    }
  }
})
