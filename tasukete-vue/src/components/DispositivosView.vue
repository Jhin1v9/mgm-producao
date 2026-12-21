<template>
  <section class="section">
    <!-- SOLICITAÇÕES PENDENTES -->
    <div class="card" v-if="solicitacoesPendentes.length > 0">
      <div class="card-header">
        <h3>Solicitações Pendentes ({{ solicitacoesPendentes.length }})</h3>
      </div>
      <div class="solicitacoes-lista">
        <div v-for="sol in solicitacoesPendentes" :key="sol.id" class="solicitacao-item">
          <div class="sol-icon" :class="sol.tipo">
            <Smartphone v-if="sol.tipo === 'novo'" :size="24" />
            <RefreshCw v-else-if="sol.tipo === 'troca'" :size="24" />
            <Unlock v-else :size="24" />
          </div>
          <div class="sol-info">
            <strong>{{ sol.tipo === 'novo' ? 'Novo dispositivo' : sol.tipo === 'troca' ? 'Troca de dispositivo' : 'Solicitação de desbloqueio' }}</strong>
            <span class="sol-usuario">{{ getNomeUsuario(sol.user_id) }}</span>
            <span class="sol-hardware">{{ sol.hardware }}</span>
            <span class="sol-ip">IP: {{ sol.ip }}</span>
            <span v-if="sol.mensagem" class="sol-msg">"{{ sol.mensagem }}"</span>
            <span class="sol-data">{{ formatarData(sol.criado_em) }}</span>
          </div>
          <div class="sol-acoes">
            <button @click="$emit('aceitar', sol.id)" class="btn-success-sm">Aceitar</button>
            <button @click="$emit('recusar', sol.id)" class="btn-danger-sm">Recusar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- DISPOSITIVOS AUTORIZADOS -->
    <div class="card">
      <div class="card-header">
        <h3>Dispositivos Autorizados ({{ dispositivosAutorizados.length }})</h3>
      </div>
      <div class="dispositivos-lista">
        <div v-if="dispositivosAutorizados.length === 0" class="empty-state">
          Nenhum dispositivo autorizado
        </div>
        <div v-for="d in dispositivosAutorizados" :key="d.id" class="disp-item">
          <div class="disp-icon">
            <Smartphone :size="32" />
          </div>
          <div class="disp-info">
            <strong>{{ d.nome || 'Dispositivo' }}</strong>
            <span class="disp-usuario">{{ getNomeUsuario(d.user_id) }}</span>
            <span class="disp-detail">IP: {{ d.ip }}</span>
            <span class="disp-detail">FP: {{ d.fingerprint?.slice(0, 16) }}...</span>
            <span class="disp-detail">{{ d.hardware }}</span>
            <span class="disp-detail">Último acesso: {{ formatarData(d.autorizado_em) }}</span>
          </div>
          <div class="disp-acoes">
            <button @click="$emit('editar', d)" class="btn-icon" title="Editar">
              <Edit2 :size="16" />
            </button>
            <button @click="$emit('bloquear', d.id)" class="btn-warning-sm">Bloquear</button>
            <button @click="$emit('remover', d.id)" class="btn-icon danger">
              <Trash2 :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- DISPOSITIVOS BLOQUEADOS -->
    <div class="card" v-if="dispositivosBloqueados.length > 0">
      <div class="card-header">
        <h3>Bloqueados ({{ dispositivosBloqueados.length }})</h3>
      </div>
      <div class="dispositivos-lista">
        <div v-for="d in dispositivosBloqueados" :key="d.id" class="disp-item bloqueado">
          <div class="disp-icon bloqueado">
            <Smartphone :size="32" />
          </div>
          <div class="disp-info">
            <strong>{{ d.nome || 'Dispositivo' }}</strong>
            <span class="disp-usuario">{{ getNomeUsuario(d.user_id) }}</span>
            <span class="disp-detail">IP: {{ d.ip }}</span>
            <span class="disp-motivo">Motivo: {{ d.motivo_bloqueio }}</span>
            <span class="disp-detail">Bloqueado em: {{ formatarData(d.bloqueado_em) }}</span>
          </div>
          <div class="disp-acoes">
            <button @click="$emit('desbloquear', d.id)" class="btn-success-sm">Desbloquear</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useDispositivosStore } from '../stores/dispositivos'
import { Smartphone, RefreshCw, Unlock, Edit2, Trash2 } from 'lucide-vue-next'

const props = defineProps({
  equipe: Array
})

const emit = defineEmits(['aceitar', 'recusar', 'editar', 'bloquear', 'desbloquear', 'remover'])

const dispositivosStore = useDispositivosStore()

const solicitacoesPendentes = computed(() => dispositivosStore.solicitacoesPendentes || [])
const dispositivosAutorizados = computed(() => dispositivosStore.dispositivosAutorizados || [])
const dispositivosBloqueados = computed(() => dispositivosStore.dispositivosBloqueados || [])

const getNomeUsuario = (userId) => {
  const u = props.equipe?.find(e => e.id === userId)
  return u?.nome || 'Usuário desconhecido'
}

const formatarData = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>
