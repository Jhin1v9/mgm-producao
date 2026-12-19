
const fs = require('fs');
const f = 'C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/stores/dispositivos.js';
let s = fs.readFileSync(f, 'utf8');

// Adicionar import do supabase no topo
if (!s.includes('from \'../lib/supabase\'')) {
  s = s.replace(
    "import { defineStore } from 'pinia'",
    "import { defineStore } from 'pinia'\nimport { supabase, isSupabaseConfigured } from '../lib/supabase'"
  );
  console.log('PATCH 1 OK: import supabase');
}

// Substituir verificarAutorizacao pra consultar Supabase primeiro
const oldVerificar = `async verificarAutorizacao(usuarioId) {
      const info = await this.coletarInfoDispositivo()

      return new Promise((resolve) => {`;

const newVerificar = `async verificarAutorizacao(usuarioId) {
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
            .single()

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
      return new Promise((resolve) => {`;

if (s.includes(oldVerificar)) {
  s = s.replace(oldVerificar, newVerificar);
  console.log('PATCH 2 OK: verificarAutorizacao com Supabase');
} else {
  console.log('PATCH 2: verificar nao achou');
}

// Também atualizar autorizarDispositivo pra salvar no Supabase
const oldAutorizar = `async autorizarDispositivo(usuarioId, info, autorizadoPor) {
      const dispositivo = {
        ...info,
        usuarioId,
        autorizado: true,
        autorizadoPor,
        autorizadoEm: Date.now(),
        ativo: true,
        ultimoAcesso: Date.now()
      }

      await this.salvarDispositivo(dispositivo)`;

const newAutorizar = `async autorizarDispositivo(usuarioId, info, autorizadoPor) {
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

      await this.salvarDispositivo(dispositivo)`;

if (s.includes(oldAutorizar)) {
  s = s.replace(oldAutorizar, newAutorizar);
  console.log('PATCH 3 OK: autorizar no Supabase');
}

fs.writeFileSync(f, s);
console.log('PATCHES DISPOSITIVO OK');
