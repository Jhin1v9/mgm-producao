<template>
  <div class="bugs-app">
    <!-- HEADER -->
    <header class="bugs-header">
      <h1><Bug :size="16" /> Bugs & Sugestões</h1>
      <span class="bugs-badge" v-if="bugsStore.totalAbertos > 0">
        {{ bugsStore.totalAbertos }} abertos
      </span>
    </header>

    <!-- TABS -->
    <div class="bugs-tabs">
      <button @click="aba = 'bugs'" :class="{ active: aba === 'bugs' }" class="bugs-tab">
        <Bug :size="16" /> Bugs ({{ bugsStore.bugs.length }})
      </button>
      <button @click="aba = 'sugestoes'" :class="{ active: aba === 'sugestoes' }" class="bugs-tab">
        <Lightbulb :size="16" /> Sugestões ({{ bugsStore.sugestoes.length }})
      </button>
    </div>

    <!-- FILTRO -->
    <div class="bugs-filtro">
      <button @click="filtro = 'todos'" :class="{ active: filtro === 'todos' }">Todos</button>
      <button @click="filtro = 'abertos'" :class="{ active: filtro === 'abertos' }">Abertos</button>
      <button @click="filtro = 'resolvidos'" :class="{ active: filtro === 'resolvidos' }">Resolvidos</button>
    </div>

    <!-- LISTA DE BUGS -->
    <div v-if="aba === 'bugs'" class="bugs-lista">
      <div v-if="bugsFiltrados.length === 0" class="bugs-empty">
        Nenhum bug {{ filtro === 'abertos' ? 'aberto' : 'encontrado' }}
      </div>

      <div v-for="bug in bugsFiltrados" :key="bug.id" class="bug-card" :class="bug.status">
        <!-- HEADER -->
        <div class="bug-card-header">
          <div class="bug-card-titulo">
            <span class="bug-prioridade" :class="bug.prioridade">
              {{ bug.prioridade }}
            </span>
            <h3>{{ bug.titulo }}</h3>
          </div>
          <span class="bug-status" :class="bug.status">{{ bug.status }}</span>
        </div>

        <!-- INFO -->
        <div class="bug-info">
          <span><User :size="16" /> {{ bug.user_nome }} ({{ bug.user_role }})</span>
          <span><MapPin :size="16" /> {{ bug.onde }}</span>
          <span><Calendar :size="16" /> {{ formatarData(bug.criado_em) }}</span>
        </div>

        <!-- DESCRIÇÃO -->
        <div class="bug-descricao">
          <div class="bug-desc-item">
            <strong>O que aconteceu:</strong>
            <p>{{ bug.oque_aconteceu }}</p>
          </div>
          <div class="bug-desc-item">
            <strong>O que deveria acontecer:</strong>
            <p>{{ bug.oque_deveria }}</p>
          </div>
        </div>

        <!-- SCREENSHOT -->
        <img v-if="bug.screenshot" :src="bug.screenshot" class="bug-screenshot">

        <!-- AÇÕES ADMIN -->
        <div v-if="ehAdmin" class="bug-acoes">
          <select v-model="bug.status" @change="atualizarBug(bug)" class="bug-select-status">
            <option value="aberto">Aberto</option>
            <option value="em_analise">Em análise</option>
            <option value="resolvido">Resolvido</option>
            <option value="rejeitado">Rejeitado</option>
          </select>
          <input 
            v-model="bug.admin_resposta" 
            @blur="atualizarBug(bug)"
            placeholder="Resposta pro usuário..."
            class="bug-resposta"
          >
        </div>
      </div>
    </div>

    <!-- LISTA DE SUGESTÕES -->
    <div v-else class="bugs-lista">
      <div v-if="sugestoesFiltradas.length === 0" class="bugs-empty">
        Nenhuma sugestão {{ filtro === 'abertos' ? 'aberta' : 'encontrada' }}
      </div>

      <div v-for="sug in sugestoesFiltradas" :key="sug.id" class="bug-card sugestao" :class="sug.status">
        <!-- HEADER -->
        <div class="bug-card-header">
          <div class="bug-card-titulo">
            <span class="bug-categoria">{{ sug.categoria }}</span>
            <h3>{{ sug.titulo }}</h3>
          </div>
          <span class="bug-status" :class="sug.status">{{ sug.status }}</span>
        </div>

        <!-- INFO -->
        <div class="bug-info">
          <span><User :size="16" /> {{ sug.user_nome }}</span>
          <span><Calendar :size="16" /> {{ formatarData(sug.criado_em) }}</span>
          <span><ThumbsUp :size="16" /> {{ sug.votos }} votos</span>
        </div>

        <!-- DESCRIÇÃO -->
        <div class="bug-descricao">
          <p>{{ sug.descricao }}</p>
        </div>

        <!-- AÇÕES -->
        <div class="bug-acoes">
          <button @click="bugsStore.votarSugestao(sug.id)" class="bug-btn-voto">
            <ThumbsUp :size="16" /> Votar
          </button>
          <template v-if="ehAdmin">
            <select v-model="sug.status" @change="atualizarSugestao(sug)" class="bug-select-status">
              <option value="aberto">Aberto</option>
              <option value="em_analise">Em análise</option>
              <option value="aprovado">Aprovado</option>
              <option value="implementado">Implementado</option>
              <option value="rejeitado">Rejeitado</option>
            </select>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBugsStore } from '../stores/bugs'
import { useAuthStore } from '../stores/auth'

const bugsStore = useBugsStore()
const auth = useAuthStore()

const aba = ref('bugs')
const filtro = ref('todos')

const ehAdmin = computed(() => 
  auth.user?.role === 'admin' || auth.user?.role === 'owner'
)

const bugsFiltrados = computed(() => {
  if (filtro.value === 'abertos') return bugsStore.bugsAbertos
  if (filtro.value === 'resolvidos') return bugsStore.bugsResolvidos
  return bugsStore.bugs
})

const sugestoesFiltradas = computed(() => {
  if (filtro.value === 'abertos') return bugsStore.sugestoesAbertas
  if (filtro.value === 'resolvidos') return bugsStore.sugestoesImplementadas
  return bugsStore.sugestoes
})

const formatarData = (ts) => {
  if (!ts) return ''
  return new Date(ts).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
  })
}

const atualizarBug = async (bug) => {
  await bugsStore.atualizarStatusBug(bug.id, bug.status, bug.admin_resposta)
}

const atualizarSugestao = async (sug) => {
  await bugsStore.atualizarStatusSugestao(sug.id, sug.status, sug.admin_resposta)
}

onMounted(async () => {
  await bugsStore.carregarTudo()
})
</script>

<style scoped>
.bugs-app {
  min-height: 100vh;
  background: var(--bg);
  padding: 16px;
}

/* HEADER */
.bugs-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.bugs-header h1 {
  margin: 0;
  font-size: 20px;
}

.bugs-badge {
  background: var(--red);
  color: white;
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-weight: 600;
}

/* TABS */
.bugs-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.bugs-tab {
  flex: 1;
  padding: 12px;
  border-radius: 10px;
  border: 2px solid var(--border);
  background: var(--card);
  color: var(--txt);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.bugs-tab.active {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

/* FILTRO */
.bugs-filtro {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.bugs-filtro button {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--card);
  color: var(--mut);
  font-size: 13px;
  cursor: pointer;
}

.bugs-filtro button.active {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}

/* LISTA */
.bugs-lista {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bugs-empty {
  text-align: center;
  color: var(--mut);
  padding: 40px;
  font-size: 14px;
}

/* CARD */
.bug-card {
  background: var(--card);
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid var(--border);
}

.bug-card.aberto { border-left-color: var(--red); }
.bug-card.em_analise { border-left-color: var(--yellow); }
.bug-card.resolvido, .bug-card.aprovado, .bug-card.implementado { border-left-color: var(--green); }
.bug-card.rejeitado { border-left-color: var(--mut); opacity: 0.7; }

.bug-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.bug-card-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.bug-card-titulo h3 {
  margin: 0;
  font-size: 15px;
}

.bug-prioridade {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 8px;
  text-transform: uppercase;
  font-weight: 700;
}

.bug-prioridade.baixa { background: #dcfce7; color: #166534; }
.bug-prioridade.media { background: #fef9c3; color: #854d0e; }
.bug-prioridade.alta { background: #ffedd5; color: #9a3412; }
.bug-prioridade.critica { background: #fee2e2; color: #991b1b; }

.bug-categoria {
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 8px;
  background: var(--blue);
  color: white;
  text-transform: uppercase;
}

.bug-status {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.bug-status.aberto { background: #fee2e2; color: #991b1b; }
.bug-status.em_analise { background: #fef9c3; color: #854d0e; }
.bug-status.resolvido, .bug-status.aprovado, .bug-status.implementado { background: #dcfce7; color: #166534; }
.bug-status.rejeitado { background: var(--border); color: var(--mut); }

.bug-info {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--mut);
  margin-bottom: 12px;
}

.bug-descricao {
  background: var(--bg);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.bug-desc-item {
  margin-bottom: 8px;
}

.bug-desc-item:last-child {
  margin-bottom: 0;
}

.bug-desc-item strong {
  font-size: 12px;
  color: var(--txt);
}

.bug-desc-item p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--mut);
}

.bug-screenshot {
  max-width: 100%;
  border-radius: 8px;
  margin-bottom: 12px;
}

.bug-acoes {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.bug-select-status {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 13px;
}

.bug-resposta {
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 13px;
}

.bug-btn-voto {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--txt);
  font-size: 13px;
  cursor: pointer;
}

.bug-btn-voto:hover {
  background: var(--orange);
  color: white;
  border-color: var(--orange);
}
</style>
