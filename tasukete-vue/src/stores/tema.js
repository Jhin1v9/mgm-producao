import { defineStore } from 'pinia'

export const useTemaStore = defineStore('tema', {
  state: () => ({
    tema: localStorage.getItem('tasukete_tema') || 'claro' // 'claro' ou 'escuro'
  }),

  getters: {
    isEscuro: (state) => state.tema === 'escuro',
    isClaro: (state) => state.tema === 'claro'
  },

  actions: {
    toggleTema() {
      this.tema = this.tema === 'claro' ? 'escuro' : 'claro'
      localStorage.setItem('tasukete_tema', this.tema)
      this.aplicarTema()
    },

    aplicarTema() {
      const root = document.documentElement

      if (this.tema === 'escuro') {
        root.classList.add('dark')
        root.setAttribute('data-theme', 'dark')
      } else {
        root.classList.remove('dark')
        root.setAttribute('data-theme', 'light')
      }

      // Forca atualizacao do body (heranca das variaveis CSS)
      if (document.body) {
        document.body.setAttribute('data-theme', this.tema)
      }
    },

    init() {
      this.aplicarTema()
    }
  }
})
