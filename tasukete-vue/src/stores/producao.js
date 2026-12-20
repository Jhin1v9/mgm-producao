import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured, insertRow, fetchTable } from '../lib/supabase'

const useSupabase = isSupabaseConfigured()

export const useProducaoStore = defineStore('producao', {
  state: () => ({
    registros: [],
    contadores: { boa: 0, defeito: 0, retrabalho: 0, parada: 0 },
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
      const hoje = new Date().toISOString().slice(0, 10)
      const registrosHoje = state.registros.filter(r => r.dia === hoje && r.tipo === 'boa')
      if (registrosHoje.length === 0) return 0
      const agora = new Date()
      const inicioTurno = new Date()
      inicioTurno.setHours(6, 0, 0, 0)
      const horasProdutivas = (agora - inicioTurno) / (1000 * 60 * 60)
      return horasProdutivas > 0 ? (registrosHoje.length / horasProdutivas).toFixed(1) : 0
    }
  },

  actions: {
    async registrar(tipo, dados = {}) {
      const registro = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        tipo,
        peca_id: this.pecaSelecionada?.id || null,
        peca_nome: this.pecaSelecionada?.nome || '',
        robo: this.robo,
        mesa: this.mesa,
        turno: this.getTurnoAtual(),
        dia: new Date().toISOString().slice(0, 10),
        ts: Date.now(),
        user_id: dados.userId,
        user_nome: dados.userNome,
        foto: dados.foto || null,
        motivo: dados.motivo || null,
        comentario: dados.comentario || '',
        ponto: dados.ponto || null
      }

      this.contadores[tipo]++
      if (tipo === 'boa') this.producaoHoje++

      // IndexedDB local (sempre)
      try { await this.salvarRegistro(registro) } catch (e) { console.log('[PROD] IDB erro:', e.message) }

      // Supabase (se configurado)
      if (useSupabase) {
        try { await insertRow('producao', registro) } catch (e) { console.log('[PROD] Supabase erro:', e.message) }
      }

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

      // Tenta Supabase primeiro
      if (useSupabase) {
        try {
          const { data, error } = await supabase
            .from('producao')
            .select('*')
            .eq('dia', hoje)
            .order('ts', { ascending: false })
          if (!error && data) {
            this.registros = data
            this.producaoHoje = data.filter(r => r.tipo === 'boa').length
            this.contadores = {
              boa: data.filter(r => r.tipo === 'boa').length,
              defeito: data.filter(r => r.tipo === 'defeito').length,
              retrabalho: data.filter(r => r.tipo === 'retrabalho').length,
              parada: data.filter(r => r.tipo === 'parada').length
            }
            return data
          }
        } catch (e) { console.log('[PROD] Supabase falhou, caindo pro IDB:', e.message) }
      }

      // Fallback IndexedDB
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
              this.registros = registros.sort((a, b) => b.ts - a.ts)
              this.producaoHoje = registros.filter(r => r.tipo === 'boa').length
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

    async carregarTodosRegistros() {
      // Tenta Supabase primeiro (cross-device)
      if (useSupabase) {
        try {
          const { data, error } = await supabase
            .from('producao')
            .select('*')
            .order('ts', { ascending: false })
            .limit(500)
          if (!error && data) {
            this.registros = data
            this.producaoHoje = data.filter(r => r.dia === new Date().toISOString().slice(0, 10) && r.tipo === 'boa').length
            this.contadores = {
              boa: data.filter(r => r.dia === new Date().toISOString().slice(0, 10) && r.tipo === 'boa').length,
              defeito: data.filter(r => r.dia === new Date().toISOString().slice(0, 10) && r.tipo === 'defeito').length,
              retrabalho: data.filter(r => r.dia === new Date().toISOString().slice(0, 10) && r.tipo === 'retrabalho').length,
              parada: data.filter(r => r.dia === new Date().toISOString().slice(0, 10) && r.tipo === 'parada').length
            }
            return data
          }
        } catch (e) { console.log('[PROD] Supabase falhou:', e.message) }
      }
      // Fallback IndexedDB
      return this.carregarRegistrosHoje()
    },

    async registrarProducao(tipo, peca, userId, userNome, robo, mesa, motivo) {
      const agora = Date.now()
      const hoje = new Date().toISOString().slice(0, 10)

      const registro = {
        id: 'reg_' + agora + '_' + Math.random().toString(36).slice(2, 8),
        tipo,
        peca_nome: peca,
        user_id: userId,
        user_nome: userNome,
        robo,
        mesa,
        motivo: motivo || '',
        dia: hoje,
        ts: agora
      }

      try {
        const db = await this.getDB()
        await db.put('registros', registro)
      } catch (e) {
        console.log('[PROD] IndexedDB erro:', e.message)
      }

      if (useSupabase) {
        try {
          const { error } = await supabase.from('producao').insert(registro)
          if (error) console.log('[PROD] Supabase erro:', error.message)
        } catch (e) {
          console.log('[PROD] Supabase falhou:', e.message)
        }
      }

      this.registros.unshift(registro)
      if (registro.dia === hoje) {
        this.producaoHoje = this.registros.filter(r => r.dia === hoje && r.tipo === 'boa').length
        this.contadores = {
          boa: this.registros.filter(r => r.dia === hoje && r.tipo === 'boa').length,
          defeito: this.registros.filter(r => r.dia === hoje && r.tipo === 'defeito').length,
          retrabalho: this.registros.filter(r => r.dia === hoje && r.tipo === 'retrabalho').length,
          parada: this.registros.filter(r => r.dia === hoje && r.tipo === 'parada').length
        }
      }

      return registro
    },

    getDB() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open('tasukete', 9)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
        req.onupgradeneeded = (e) => {
          const db = e.target.result
          if (!db.objectStoreNames.contains('registros')) {
            db.createObjectStore('registros', { keyPath: 'id' })
          }
        }
      })
    },

    getTurnoAtual() {
      const h = new Date().getHours()
      if (h >= 6 && h < 14) return 'matutino'
      if (h >= 14 && h < 22) return 'vespertino'
      return 'noturno'
    },

    selecionarPeca(peca) { this.pecaSelecionada = peca },
    selecionarRobo(robo) { this.robo = robo },
    selecionarMesa(mesa) { this.mesa = mesa }
  }
})
