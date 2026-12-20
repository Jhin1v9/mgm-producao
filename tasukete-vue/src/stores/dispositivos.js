import { defineStore } from 'pinia'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export const useDispositivosStore = defineStore('dispositivos', {
  state: () => ({
    dispositivoAtual: null,
    dispositivosAutorizados: [],
    solicitacoesPendentes: [],
    deviceId: null
  }),

  getters: {
    totalAutorizados: (state) => state.dispositivosAutorizados.length,
    totalPendentes: (state) => state.solicitacoesPendentes.length,

    dispositivosPorUsuario: (state) => {
      const map = {}
      state.dispositivosAutorizados.forEach(d => {
        if (!map[d.usuarioId]) map[d.usuarioId] = []
        map[d.usuarioId].push(d)
      })
      return map
    }
  },

  actions: {
    // Gerar/obter device ID único
    async getDeviceId() {
      if (this.deviceId) return this.deviceId

      let deviceId = localStorage.getItem('tasukete_device_id')
      if (!deviceId) {
        deviceId = 'dev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
        localStorage.setItem('tasukete_device_id', deviceId)
      }

      this.deviceId = deviceId
      return deviceId
    },

    // Coletar informações do dispositivo
    async coletarInfoDispositivo() {
      const deviceId = await this.getDeviceId()

      // Informações básicas do navegador
      const info = {
        deviceId,
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        screenWidth: screen.width,
        screenHeight: screen.height,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        hardwareConcurrency: navigator.hardwareConcurrency || 'unknown',
        deviceMemory: navigator.deviceMemory || 'unknown',
        touchPoints: navigator.maxTouchPoints || 0,
        online: navigator.onLine,
        cookieEnabled: navigator.cookieEnabled,
        doNotTrack: navigator.doNotTrack,
        vendor: navigator.vendor,
        product: navigator.product,
        productSub: navigator.productSub,
        appName: navigator.appName,
        appVersion: navigator.appVersion,
        appCodeName: navigator.appCodeName,
        // Data e hora
        timestamp: Date.now(),
        dataHora: new Date().toISOString(),
        // Bateria (se disponível)
        bateria: null,
        // Conexão (se disponível)
        conexao: null,
        // Tipo de dispositivo
        tipo: this.detectarTipoDispositivo(),
        // Nome amigável
        nomeAmigavel: this.gerarNomeAmigavel()
      }

      // Tentar pegar informações da bateria (com timeout 3s)
      if (navigator.getBattery) {
        try {
          const bCtrl = new AbortController()
          const bt = setTimeout(() => bCtrl.abort(), 3000)
          const battery = await navigator.getBattery()
          clearTimeout(bt)
          info.bateria = {
            nivel: Math.round(battery.level * 100),
            carregando: battery.charging,
            tempoDescarga: battery.dischargingTime,
            tempoCarga: battery.chargingTime
          }
        } catch (e) {
          console.log('Bateria não disponível')
        }
      }

      // Tentar pegar informações da conexão
      if (navigator.connection) {
        info.conexao = {
          tipo: navigator.connection.effectiveType,
          downlink: navigator.connection.downlink,
          rtt: navigator.connection.rtt,
          saveData: navigator.connection.saveData
        }
      }

      // Tentar pegar IP (com timeout real via AbortController - nunca trava)
      try {
        const ctrl = new AbortController()
        const t = setTimeout(() => ctrl.abort(), 5000)
        const response = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal })
        clearTimeout(t)
        const data = await response.json()
        info.ip = data.ip
      } catch (e) {
        info.ip = 'unknown'
      }

      this.dispositivoAtual = info
      return info
    },

    // Detectar tipo de dispositivo
    detectarTipoDispositivo() {
      const ua = navigator.userAgent.toLowerCase()

      // iPhone
      if (/iphone/.test(ua)) return 'iphone'

      // iPad
      if (/ipad/.test(ua)) return 'ipad'

      // Android
      if (/android/.test(ua)) {
        if (/mobile/.test(ua)) return 'android-phone'
        return 'android-tablet'
      }

      // Windows
      if (/windows/.test(ua)) return 'windows-pc'

      // Mac
      if (/mac/.test(ua)) return 'mac-pc'

      // Linux
      if (/linux/.test(ua)) return 'linux-pc'

      return 'unknown'
    },

    // Gerar nome amigável do dispositivo
    gerarNomeAmigavel() {
      const tipo = this.detectarTipoDispositivo()
      const ua = navigator.userAgent

      // Tentar extrair modelo do iPhone
      if (tipo === 'iphone') {
        const match = ua.match(/iPhone OS (\d+_\d+)/)
        if (match) {
          const version = match[1].replace('_', '.')
          // Mapear versão do iOS pra modelo aproximado
          if (parseFloat(version) >= 17) return 'iPhone 15 Pro/Pro Max'
          if (parseFloat(version) >= 16) return 'iPhone 14/14 Pro'
          if (parseFloat(version) >= 15) return 'iPhone 13/13 Pro'
          return 'iPhone (modelo desconhecido)'
        }
        return 'iPhone'
      }

      // Android
      if (tipo.startsWith('android')) {
        const match = ua.match(/Android (\d+\.\d+)/)
        if (match) return `Android ${match[1]}`
        return 'Android'
      }

      // Windows
      if (tipo === 'windows-pc') {
        if (/Windows NT 10/.test(ua)) return 'Windows 10/11'
        if (/Windows NT 6.3/.test(ua)) return 'Windows 8.1'
        return 'Windows PC'
      }

      // Mac
      if (tipo === 'mac-pc') return 'Mac'

      return tipo
    },

    // Verificar se dispositivo está autorizado
    async verificarAutorizacao(usuarioId) {
      const info = await this.coletarInfoDispositivo()

      // TENTAR SUPABASE PRIMEIRO (compartilhado entre aparelhos)
      if (isSupabaseConfigured()) {
        try {
          const { data, error } = await supabase
            .from('dispositivos')
            .select('*')
            .eq('device_id', info.deviceId)
            .eq('user_id', usuarioId)
            .eq('ativo', true)
            .maybeSingle()

          if (!error && data) {
            return { autorizado: true, dispositivo: data }
          }

          // Não achou este dispositivo - ver se usuário tem OUTROS autorizados
          const { data: outros } = await supabase
            .from('dispositivos')
            .select('*')
            .eq('user_id', usuarioId)
            .eq('ativo', true)
            .neq('device_id', info.deviceId)

          if (outros && outros.length > 0) {
            return {
              autorizado: false,
              motivo: 'outro_dispositivo',
              dispositivoAtual: outros[0],
              novoDispositivo: info
            }
          }

          return { autorizado: false, motivo: 'primeiro_acesso', novoDispositivo: info }
        } catch (e) {
          console.log('[DISP] Supabase erro, fallback IndexedDB:', e.message)
        }
      }

      // FALLBACK: IndexedDB local
      return new Promise((resolve) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          if (!e.target.result.objectStoreNames.contains('dispositivos')) {
            e.target.result.createObjectStore('dispositivos', { keyPath: 'deviceId' })
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('dispositivos')) {
            resolve({ autorizado: false, motivo: 'store_nao_existe' })
            return
          }

          const tx = db.transaction('dispositivos', 'readonly')
          const store = tx.objectStore('dispositivos')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            const dispositivos = getAll.result

            // Verificar se este dispositivo está autorizado para este usuário
            const autorizado = dispositivos.find(d => 
              d.deviceId === info.deviceId && 
              d.usuarioId === usuarioId && 
              d.ativo === true
            )

            if (autorizado) {
              resolve({ autorizado: true, dispositivo: autorizado })
            } else {
              // Verificar se usuário tem outros dispositivos autorizados
              const outrosDispositivos = dispositivos.filter(d => 
                d.usuarioId === usuarioId && 
                d.ativo === true &&
                d.deviceId !== info.deviceId
              )

              if (outrosDispositivos.length > 0) {
                resolve({ 
                  autorizado: false, 
                  motivo: 'outro_dispositivo',
                  dispositivoAtual: outrosDispositivos[0],
                  novoDispositivo: info
                })
              } else {
                resolve({ 
                  autorizado: false, 
                  motivo: 'primeiro_acesso',
                  novoDispositivo: info
                })
              }
            }
          }
        }
      })
    },

    // Autorizar dispositivo (só owner/admin)
    async autorizarDispositivo(usuarioId, info, autorizadoPor) {
      const dispositivo = {
        ...info,
        usuarioId,
        autorizado: true,
        autorizadoPor,
        autorizadoEm: Date.now(),
        ativo: true,
        ultimoAcesso: Date.now()
      }

      // Salvar no Supabase (compartilhado)
      if (isSupabaseConfigured()) {
        try {
          await supabase.from('dispositivos').upsert({
            device_id: info.deviceId,
            user_id: usuarioId,
            tipo: info.tipo,
            nome_amigavel: info.nomeAmigavel,
            ip: info.ip,
            user_agent: info.userAgent,
            platform: info.platform,
            screen_width: info.screenWidth,
            screen_height: info.screenHeight,
            bateria: info.bateria,
            conexao: info.conexao,
            autorizado: true,
            autorizado_por: autorizadoPor,
            autorizado_em: new Date().toISOString(),
            ativo: true,
            ultimo_acesso: new Date().toISOString()
          }, { onConflict: 'device_id' })
          console.log('[DISP] Salvo no Supabase')
        } catch (e) {
          console.log('[DISP] Supabase erro:', e.message)
        }
      }

      await this.salvarDispositivo(dispositivo)

      // Remover de solicitações pendentes
      this.solicitacoesPendentes = this.solicitacoesPendentes.filter(
        s => s.deviceId !== info.deviceId
      )

      return dispositivo
    },

    // Salvar dispositivo
    async salvarDispositivo(dispositivo) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          if (!e.target.result.objectStoreNames.contains('dispositivos')) {
            e.target.result.createObjectStore('dispositivos', { keyPath: 'deviceId' })
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result
          const tx = db.transaction('dispositivos', 'readwrite')
          const store = tx.objectStore('dispositivos')
          const put = store.put(dispositivo)
          put.onsuccess = () => resolve(put.result)
          put.onerror = () => reject(put.error)
        }
      })
    },

    // Solicitar autorização (quando usuário tenta entrar em dispositivo não autorizado)
    async solicitarAutorizacao(usuarioId, usuarioNome, info) {
      const solicitacao = {
        id: Date.now() + '-sol',
        usuarioId,
        usuarioNome,
        deviceId: info.deviceId,
        info: info,
        dataHora: Date.now(),
        status: 'pendente'
      }

      this.solicitacoesPendentes.push(solicitacao)

      // Salvar no IndexedDB
      await this.salvarSolicitacao(solicitacao)

      // Aqui enviaria notificação pro owner/admin
      console.log('Solicitação de autorização:', solicitacao)

      return solicitacao
    },

    async salvarSolicitacao(solicitacao) {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          if (!e.target.result.objectStoreNames.contains('solicitacoes_dispositivo')) {
            e.target.result.createObjectStore('solicitacoes_dispositivo', { keyPath: 'id' })
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('solicitacoes_dispositivo')) {
            db.close()
            const newRequest = indexedDB.open('tasukete', 9)
            newRequest.onupgradeneeded = (e) => {
              e.target.result.createObjectStore('solicitacoes_dispositivo', { keyPath: 'id' })
            }
            newRequest.onsuccess = (e) => {
              const db = e.target.result
              const tx = db.transaction('solicitacoes_dispositivo', 'readwrite')
              const store = tx.objectStore('solicitacoes_dispositivo')
              const put = store.put(solicitacao)
              put.onsuccess = () => resolve(put.result)
              put.onerror = () => reject(put.error)
            }
          } else {
            const tx = db.transaction('solicitacoes_dispositivo', 'readwrite')
            const store = tx.objectStore('solicitacoes_dispositivo')
            const put = store.put(solicitacao)
            put.onsuccess = () => resolve(put.result)
            put.onerror = () => reject(put.error)
          }
        }
      })
    },

    // Carregar dispositivos autorizados
    async carregarDispositivos(usuarioId = null) {
      return new Promise((resolve) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          if (!e.target.result.objectStoreNames.contains('dispositivos')) {
            e.target.result.createObjectStore('dispositivos', { keyPath: 'deviceId' })
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('dispositivos')) {
            resolve([])
            return
          }

          const tx = db.transaction('dispositivos', 'readonly')
          const store = tx.objectStore('dispositivos')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            let dispositivos = getAll.result

            if (usuarioId) {
              dispositivos = dispositivos.filter(d => d.usuarioId === usuarioId)
            }

            this.dispositivosAutorizados = dispositivos
            resolve(dispositivos)
          }
        }
      })
    },

    // Carregar solicitações pendentes
    async carregarSolicitacoes() {
      return new Promise((resolve) => {
        const request = indexedDB.open('tasukete', 9)
        request.onupgradeneeded = (e) => {
          if (!e.target.result.objectStoreNames.contains('solicitacoes_dispositivo')) {
            e.target.result.createObjectStore('solicitacoes_dispositivo', { keyPath: 'id' })
          }
        }
        request.onsuccess = (e) => {
          const db = e.target.result

          if (!db.objectStoreNames.contains('solicitacoes_dispositivo')) {
            resolve([])
            return
          }

          const tx = db.transaction('solicitacoes_dispositivo', 'readonly')
          const store = tx.objectStore('solicitacoes_dispositivo')
          const getAll = store.getAll()

          getAll.onsuccess = () => {
            const solicitacoes = getAll.result.filter(s => s.status === 'pendente')
            this.solicitacoesPendentes = solicitacoes
            resolve(solicitacoes)
          }
        }
      })
    },

    // Remover autorização de dispositivo
    async removerAutorizacao(deviceId) {
      const dispositivo = this.dispositivosAutorizados.find(d => d.deviceId === deviceId)
      if (dispositivo) {
        dispositivo.ativo = false
        dispositivo.removidoEm = Date.now()
        await this.salvarDispositivo(dispositivo)

        this.dispositivosAutorizados = this.dispositivosAutorizados.filter(
          d => d.deviceId !== deviceId
        )
      }
    },

    // Trocar dispositivo autorizado (remove antigo, autoriza novo)
    async trocarDispositivo(usuarioId, novoDeviceId, autorizadoPor) {
      // Remover todos os dispositivos antigos do usuário
      const antigos = this.dispositivosAutorizados.filter(d => d.usuarioId === usuarioId)
      for (const antigo of antigos) {
        await this.removerAutorizacao(antigo.deviceId)
      }

      // Autorizar novo dispositivo
      const novo = this.solicitacoesPendentes.find(s => s.deviceId === novoDeviceId)
      if (novo) {
        await this.autorizarDispositivo(usuarioId, novo.info, autorizadoPor)
      }
    },

    // Registrar acesso
    async registrarAcesso(deviceId) {
      const dispositivo = this.dispositivosAutorizados.find(d => d.deviceId === deviceId)
      if (dispositivo) {
        dispositivo.ultimoAcesso = Date.now()
        await this.salvarDispositivo(dispositivo)
      }
    }
  }
})
