import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useProblemasStore = defineStore('problemas', {
  state: () => ({
    problemas: [],
    carregando: false
  }),

  getters: {
    problemasDefeito: (state) => state.problemas.filter(p => p.categoria === 'defeito'),
    problemasRetrabalho: (state) => state.problemas.filter(p => p.categoria === 'retrabalho'),

    // Top problemas mais usados
    topProblemas: (state) => {
      return [...state.problemas].sort((a, b) => b.count - a.count).slice(0, 5)
    }
  },

  actions: {
    async carregarProblemas() {
      this.carregando = true

      if (!useSupabase) {
        this.carregando = false
        return
      }

      try {
        const { data, error } = await supabase
          .from('problemas')
          .select('*')
          .order('count', { ascending: false })
          .limit(20)

        if (error) throw error
        this.problemas = data || []
      } catch (e) {
        console.error('[PROBLEMAS] Erro:', e.message)
      } finally {
        this.carregando = false
      }
    },

    async buscarProblema(descricao, categoria) {
      // Busca problema similar (mesma descrição + categoria)
      const existente = this.problemas.find(p => 
        p.descricao?.toLowerCase() === descricao?.toLowerCase() && 
        p.categoria === categoria
      )
      return existente || null
    },

    async registrarUso(problemaId) {
      // Incrementa count do problema
      const problema = this.problemas.find(p => p.id === problemaId)
      if (!problema) return

      problema.count++
      problema.ultimo_uso = Date.now()

      if (useSupabase) {
        try {
          await supabase
            .from('problemas')
            .update({ count: problema.count, ultimo_uso: problema.ultimo_uso })
            .eq('id', problemaId)
        } catch (e) {
          console.error('[PROBLEMAS] Erro ao atualizar:', e.message)
        }
      }
    },

    async criarProblema(descricao, categoria, foto = null) {
      const novo = {
        id: crypto.randomUUID(),
        descricao,
        categoria,
        foto,
        count: 1,
        ultimo_uso: Date.now(),
        criado_em: Date.now()
      }

      this.problemas.unshift(novo)

      if (useSupabase) {
        try {
          await supabase.from('problemas').insert(novo)
        } catch (e) {
          console.error('[PROBLEMAS] Erro ao criar:', e.message)
        }
      }

      return novo
    }
  }
})
