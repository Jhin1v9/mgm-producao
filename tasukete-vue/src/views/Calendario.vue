<template>
  <div class="calendario-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.back()" class="btn-voltar">←</button>
      <h1>Calendário</h1>
    </div>

    <!-- Navegação do Mês -->
    <div class="mes-navegacao">
      <button @click="mesAnterior" class="btn-nav">←</button>
      <h2>{{ nomeMes }} {{ ano }}</h2>
      <button @click="proximoMes" class="btn-nav">→</button>
    </div>

    <!-- Grid do Calendário -->
    <div class="calendario-grid">
      <!-- Dias da semana -->
      <div class="dia-semana" v-for="dia in diasSemana" :key="dia">
        {{ dia }}
      </div>

      <!-- Dias do mês -->
      <div 
        v-for="(dia, index) in diasMes" 
        :key="index"
        class="dia"
        :class="{ 
          'hoje': ehHoje(dia),
          'selecionado': diaSelecionado === dia,
          'tem-producao': temProducao(dia),
          'vazio': !dia
        }"
        @click="selecionarDia(dia)"
      >
        <span class="dia-numero">{{ dia }}</span>
        <span v-if="temProducao(dia)" class="dia-producao">
          {{ producaoDoDia(dia) }}
        </span>
      </div>
    </div>

    <!-- Detalhes do Dia Selecionado -->
    <div v-if="diaSelecionado" class="card-detalhes">
      <h3>{{ diaSelecionado }}/{{ mes + 1 }}/{{ ano }}</h3>

      <div v-if="producaoSelecionada.length > 0" class="producao-dia">
        <div class="producao-resumo">
          <span>Total: {{ producaoSelecionada.length }} registros</span>
          <span>Boas: {{ contarBoas }}</span>
        </div>

        <div class="lista-producao">
          <div 
            v-for="reg in producaoSelecionada.slice(0, 10)" 
            :key="reg.id"
            class="registro"
          >
            <span class="registro-tipo" :class="reg.tipo">{{ reg.tipo }}</span>
            <span>{{ reg.userNome }}</span>
            <span>{{ formatarHora(reg.ts) }}</span>
          </div>
        </div>
      </div>

      <div v-else class="sem-producao">
        Nenhuma produção neste dia
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const hoje = new Date()
const ano = ref(hoje.getFullYear())
const mes = ref(hoje.getMonth())
const diaSelecionado = ref(null)
const producao = ref([])

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const nomeMes = computed(() => {
  const nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
  return nomes[mes.value]
})

const diasMes = computed(() => {
  const primeiroDia = new Date(ano.value, mes.value, 1)
  const ultimoDia = new Date(ano.value, mes.value + 1, 0)
  const diasNoMes = ultimoDia.getDate()
  const diaSemanaInicio = primeiroDia.getDay()

  const dias = []

  // Dias vazios do início
  for (let i = 0; i < diaSemanaInicio; i++) {
    dias.push(null)
  }

  // Dias do mês
  for (let i = 1; i <= diasNoMes; i++) {
    dias.push(i)
  }

  return dias
})

const producaoSelecionada = computed(() => {
  if (!diaSelecionado.value) return []
  const data = `${ano.value}-${String(mes.value + 1).padStart(2, '0')}-${String(diaSelecionado.value).padStart(2, '0')}`
  return producao.value.filter(r => r.dia === data)
})

const contarBoas = computed(() => {
  return producaoSelecionada.value.filter(r => r.tipo === 'boa').length
})

const ehHoje = (dia) => {
  return dia === hoje.getDate() && 
         mes.value === hoje.getMonth() && 
         ano.value === hoje.getFullYear()
}

const temProducao = (dia) => {
  if (!dia) return false
  const data = `${ano.value}-${String(mes.value + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  return producao.value.some(r => r.dia === data)
}

const producaoDoDia = (dia) => {
  const data = `${ano.value}-${String(mes.value + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
  return producao.value.filter(r => r.dia === data && r.tipo === 'boa').length
}

const selecionarDia = (dia) => {
  if (dia) {
    diaSelecionado.value = dia
  }
}

const mesAnterior = () => {
  if (mes.value === 0) {
    mes.value = 11
    ano.value--
  } else {
    mes.value--
  }
  diaSelecionado.value = null
}

const proximoMes = () => {
  if (mes.value === 11) {
    mes.value = 0
    ano.value++
  } else {
    mes.value++
  }
  diaSelecionado.value = null
}

const formatarHora = (ts) => {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const carregarProducao = async () => {
  // Carregar do IndexedDB
  return new Promise((resolve) => {
    const request = indexedDB.open('tasukete', 6)
    request.onsuccess = (e) => {
      const db = e.target.result
      const tx = db.transaction('registros', 'readonly')
      const store = tx.objectStore('registros')
      const getAll = store.getAll()
      getAll.onsuccess = () => {
        producao.value = getAll.result
        resolve()
      }
    }
  })
}

onMounted(async () => {
  await carregarProducao()
})
</script>

<style scoped>
.calendario-container {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 16px;
}

.header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.btn-voltar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: white;
  border: 1px solid #e5e7eb;
  font-size: 18px;
}

.header h1 {
  font-size: 20px;
}

/* Navegação do Mês */
.mes-navegacao {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-nav {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: white;
  border: 1px solid #e5e7eb;
  font-size: 18px;
}

.mes-navegacao h2 {
  font-size: 18px;
}

/* Grid do Calendário */
.calendario-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  background: white;
  border-radius: 12px;
  padding: 12px;
}

.dia-semana {
  text-align: center;
  font-size: 12px;
  font-weight: bold;
  color: #67707e;
  padding: 8px;
}

.dia {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
}

.dia:hover {
  background: #f3f4f6;
}

.dia.vazio {
  cursor: default;
}

.dia.hoje {
  background: #e87722;
  color: white;
}

.dia.selecionado {
  background: #dbeafe;
  border: 2px solid #3b82f6;
}

.dia-numero {
  font-size: 14px;
  font-weight: 500;
}

.dia-producao {
  font-size: 10px;
  color: #16a34a;
  font-weight: bold;
}

.dia.hoje .dia-producao {
  color: white;
}

/* Detalhes do Dia */
.card-detalhes {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-top: 16px;
}

.card-detalhes h3 {
  margin-bottom: 16px;
  font-size: 16px;
}

.producao-resumo {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #67707e;
}

.lista-producao {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.registro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: #f9fafb;
  border-radius: 6px;
  font-size: 13px;
}

.registro-tipo {
  font-weight: bold;
  text-transform: uppercase;
  font-size: 11px;
}

.registro-tipo.boa { color: #16a34a; }
.registro-tipo.defeito { color: #dc2626; }
.registro-tipo.retrabalho { color: #d97706; }
.registro-tipo.parada { color: #4b5563; }

.sem-producao {
  text-align: center;
  color: #67707e;
  padding: 40px;
}
</style>
