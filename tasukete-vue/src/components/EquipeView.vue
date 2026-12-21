<template>
  <section class="section">
    <div class="card">
      <div class="card-header">
        <h3>Equipe ({{ equipeFiltrada.length }})</h3>
        <div class="header-actions">
          <input v-model="busca" type="text" placeholder="Buscar..." class="input-busca">
          <button @click="$emit('novo-usuario')" class="btn-primary-sm">
            <Plus :size="16" /> Novo
          </button>
        </div>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Foto</th>
            <th>Nome</th>
            <th>Matrícula</th>
            <th>Função</th>
            <th>Status</th>
            <th>Mesa</th>
            <th>Produção</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="carregando">
            <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
              <div class="spinner"></div>
              <p>Carregando equipe...</p>
            </td>
          </tr>
          <tr v-else-if="equipeFiltrada.length === 0">
            <td colspan="8" style="text-align:center;padding:40px;color:var(--mut)">
              {{ busca ? 'Nenhum resultado para "' + busca + '"' : 'Nenhum usuário encontrado' }}
            </td>
          </tr>
          <tr v-else v-for="u in equipeFiltrada" :key="u.id" @click="selecionar(u)" class="row-clickable">
            <td data-label="Foto">
              <img v-if="u.foto" :src="u.foto" class="table-avatar">
              <div v-else class="table-avatar-placeholder">{{ u.nome.charAt(0) }}</div>
            </td>
            <td data-label="Nome">{{ u.nome }}</td>
            <td data-label="Matrícula" class="mono">{{ u.matricula }}</td>
            <td data-label="Função">
              <span class="badge" :class="u.role">{{ u.role }}</span>
            </td>
            <td data-label="Status">
              <span class="status-dot" :class="u.status"></span>
            </td>
            <td data-label="Mesa">{{ u.mesa || '—' }}</td>
            <td data-label="Produção">{{ producaoPorUsuario(u.id) }} peças</td>
            <td @click.stop>
              <button @click="selecionar(u)" class="btn-icon" title="Ver">
                <Eye :size="16" />
              </button>
              <button @click="$emit('mensagem', u)" class="btn-icon" title="Mensagem">
                <MessageSquare :size="16" />
              </button>
              <button @click="$emit('editar', u)" class="btn-icon">
                <Edit2 :size="16" />
              </button>
              <button @click="$emit('remover', u)" class="btn-icon danger">
                <Trash2 :size="16" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- DRAWER USUÁRIO -->
    <div v-if="usuarioSelecionado" class="drawer-overlay" @click="fecharDrawer">
      <div class="drawer" @click.stop>
        <div class="drawer-header">
          <div class="drawer-avatar-placeholder">{{ usuarioSelecionado.nome?.charAt(0) }}</div>
          <div class="drawer-info">
            <h3>{{ usuarioSelecionado.nome }}</h3>
            <p>{{ usuarioSelecionado.role }} · {{ usuarioSelecionado.matricula }}</p>
          </div>
          <button @click="fecharDrawer" class="drawer-close">×</button>
        </div>

        <div class="drawer-body">
          <div class="drawer-stats">
            <div class="dstat">
              <span class="dstat-val green">{{ producaoUsuario.boas }}</span>
              <span class="dstat-label">Boas</span>
            </div>
            <div class="dstat">
              <span class="dstat-val red">{{ producaoUsuario.defeitos }}</span>
              <span class="dstat-label">Defeitos</span>
            </div>
            <div class="dstat">
              <span class="dstat-val yellow">{{ producaoUsuario.retrabalhos }}</span>
              <span class="dstat-label">Retrabalho</span>
            </div>
            <div class="dstat">
              <span class="dstat-val">{{ producaoUsuario.paradas }}</span>
              <span class="dstat-label">Paradas</span>
            </div>
          </div>

          <!-- DISPOSITIVO -->
          <div class="drawer-dispositivo" v-if="infoDispositivo">
            <h4>Dispositivo</h4>
            <div class="disp-status" :class="infoDispositivo.status">
              <span v-if="infoDispositivo.status === 'autorizado'" class="disp-dot"></span>
              {{ infoDispositivo.status === 'autorizado' ? 'Autorizado' : 'Sem dispositivo' }}
            </div>
            <template v-if="infoDispositivo.status === 'autorizado'">
              <div class="disp-row"><span>Nome</span><strong>{{ infoDispositivo.nome }}</strong></div>
              <div class="disp-row"><span>Fingerprint</span><code>{{ infoDispositivo.fingerprint }}</code></div>
              <div class="disp-row"><span>IP</span><code>{{ infoDispositivo.ip }}</code></div>
              <div class="disp-row"><span>Hardware</span><code>{{ infoDispositivo.hardware }}</code></div>
              <div class="disp-row"><span>Último acesso</span><span>{{ infoDispositivo.ultimoAcesso }}</span></div>
            </template>
          </div>

          <h4>Registros de hoje</h4>
          <div class="drawer-regs">
            <div v-if="producaoUsuario.registros.length === 0" class="drawer-empty">
              Sem registros hoje
            </div>
            <div v-for="r in producaoUsuario.registros" :key="r.id" class="drawer-reg" :class="r.tipo">
              <span>{{ r.tipo }}</span>
              <span>{{ r.peca_nome || '—' }}</span>
              <span>{{ formatarHora(r.ts) }}</span>
            </div>
          </div>

          <div class="drawer-actions">
            <button @click="$emit('mensagem', usuarioSelecionado)" class="btn-primary">Mensagem</button>
            <button @click="$emit('editar', usuarioSelecionado)" class="btn-secondary">Editar</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Plus, Eye, MessageSquare, Edit2, Trash2 } from 'lucide-vue-next'
import { useDispositivosStore } from '../stores/dispositivos'

const props = defineProps({
  equipe: Array,
  todosRegistros: Array,
  carregando: Boolean
})

const emit = defineEmits(['novo-usuario', 'mensagem', 'editar', 'remover'])

const dispositivosStore = useDispositivosStore()
const busca = ref('')
const usuarioSelecionado = ref(null)

const equipeFiltrada = computed(() => {
  if (!busca.value) return props.equipe || []
  const q = busca.value.toLowerCase()
  return (props.equipe || []).filter(u => 
    u.nome?.toLowerCase().includes(q) || String(u.matricula).includes(q)
  )
})

const producaoPorUsuario = (userId) => {
  const hoje = new Date().toISOString().slice(0, 10)
  return (props.todosRegistros || []).filter(r => r.dia === hoje && r.user_id === userId && r.tipo === 'boa').length
}

const producaoUsuario = computed(() => {
  if (!usuarioSelecionado.value) return { boas: 0, defeitos: 0, retrabalhos: 0, paradas: 0, registros: [] }
  const hoje = new Date().toISOString().slice(0, 10)
  const regs = (props.todosRegistros || []).filter(r => r.dia === hoje && r.user_id === usuarioSelecionado.value.id)
  return {
    boas: regs.filter(r => r.tipo === 'boa').length,
    defeitos: regs.filter(r => r.tipo === 'defeito').length,
    retrabalhos: regs.filter(r => r.tipo === 'retrabalho').length,
    paradas: regs.filter(r => r.tipo === 'parada').length,
    registros: regs.sort((a, b) => b.ts - a.ts).slice(0, 10)
  }
})

const infoDispositivo = computed(() => {
  if (!usuarioSelecionado.value) return null
  const disp = dispositivosStore.dispositivosAutorizados?.find(d => d.usuarioId === usuarioSelecionado.value.id)
  if (!disp) return { status: 'sem_dispositivo' }
  return {
    status: 'autorizado',
    nome: disp.nome || 'Dispositivo',
    fingerprint: disp.fingerprint || disp.id?.slice(0, 16) || 'N/A',
    ip: disp.ip || disp.ultimoIp || 'N/A',
    hardware: disp.hardware || disp.userAgent?.slice(0, 50) || 'N/A',
    ultimoAcesso: disp.ultimoAcesso ? formatarHora(disp.ultimoAcesso) : 'N/A'
  }
})

const selecionar = (u) => { usuarioSelecionado.value = u }
const fecharDrawer = () => { usuarioSelecionado.value = null }

const formatarHora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
</script>
