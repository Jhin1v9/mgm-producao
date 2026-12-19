<template>
  <div class="relatorio-container">
    <!-- Header -->
    <div class="header">
      <button @click="$router.back()" class="btn-voltar">←</button>
      <h1>Relatório do Turno</h1>
      <button @click="exportarCSV" class="btn-exportar">
        📊 Exportar
      </button>
    </div>

    <!-- Resumo Geral -->
    <div class="card-resumo">
      <div class="resumo-item">
        <span class="resumo-numero">{{ producao.totalBoas }}</span>
        <span class="resumo-label">Peças Boas</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-numero defeito">{{ producao.contadores.defeito }}</span>
        <span class="resumo-label">Defeitos</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-numero retrabalho">{{ producao.contadores.retrabalho }}</span>
        <span class="resumo-label">Retrabalhos</span>
      </div>
      <div class="resumo-item">
        <span class="resumo-numero">{{ producao.contadores.parada }}</span>
        <span class="resumo-label">Paradas</span>
      </div>
    </div>

    <!-- Métricas -->
    <div class="card-metricas">
      <h3>Métricas</h3>
      <div class="metrica">
        <span>Tempo Produtivo</span>
        <span>{{ tempoProdutivo }}</span>
      </div>
      <div class="metrica">
        <span>Ritmo</span>
        <span>{{ producao.ritmo }} peças/hora</span>
      </div>
      <div class="metrica">
        <span>Meta</span>
        <span>{{ producao.producaoHoje }}/{{ producao.meta }} ({{ producao.metaPercentual }}%)</span>
      </div>
    </div>

    <!-- Registros -->
    <div class="card-registros">
      <h3>Registros ({{ producao.totalRegistros }})</h3>
      <div class="lista-registros">
        <div 
          v-for="reg in producao.registros.slice(0, 50)" 
          :key="reg.id"
          class="registro"
          :class="reg.tipo"
        >
          <div class="registro-info">
            <span class="registro-tipo">{{ reg.tipo.toUpperCase() }}</span>
            <span class="registro-peca">{{ reg.pecaNome || 'Sem peça' }}</span>
          </div>
          <div class="registro-detalhes">
            <span>{{ reg.userNome }}</span>
            <span>{{ formatarHora(reg.ts) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProducaoStore } from '../stores/producao'

const producao = useProducaoStore()

const tempoProdutivo = computed(() => {
  // Calcular tempo produtivo (simplificado)
  const agora = new Date()
  const inicioTurno = new Date()
  inicioTurno.setHours(6, 0, 0, 0)

  const diff = agora - inicioTurno
  const horas = Math.floor(diff / (1000 * 60 * 60))
  const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  return `${horas}h ${minutos}min`
})

const formatarHora = (ts) => {
  return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const exportarCSV = () => {
  producao.exportarCSV()
}

onMounted(async () => {
  await producao.carregarRegistrosHoje()
})
</script>

<style scoped>
.relatorio-container {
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
  flex: 1;
  font-size: 20px;
}

.btn-exportar {
  padding: 10px 16px;
  background: #16a34a;
  color: white;
  border-radius: 8px;
}

/* Resumo */
.card-resumo {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-around;
}

.resumo-item {
  text-align: center;
}

.resumo-numero {
  font-size: 32px;
  font-weight: bold;
  display: block;
}

.resumo-numero.defeito { color: #dc2626; }
.resumo-numero.retrabalho { color: #d97706; }

.resumo-label {
  font-size: 12px;
  color: #67707e;
}

/* Métricas */
.card-metricas {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}

.card-metricas h3 {
  margin-bottom: 16px;
  font-size: 16px;
}

.metrica {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;
}

.metrica:last-child {
  border-bottom: none;
}

/* Registros */
.card-registros {
  background: white;
  border-radius: 12px;
  padding: 20px;
}

.card-registros h3 {
  margin-bottom: 16px;
  font-size: 16px;
}

.lista-registros {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.registro {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  background: #f9fafb;
  border-left: 4px solid #e5e7eb;
}

.registro.boa { border-left-color: #16a34a; }
.registro.defeito { border-left-color: #dc2626; }
.registro.retrabalho { border-left-color: #d97706; }
.registro.parada { border-left-color: #4b5563; }

.registro-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.registro-tipo {
  font-weight: bold;
  font-size: 12px;
}

.registro.boa .registro-tipo { color: #16a34a; }
.registro.defeito .registro-tipo { color: #dc2626; }
.registro.retrabalho .registro-tipo { color: #d97706; }
.registro.parada .registro-tipo { color: #4b5563; }

.registro-peca {
  font-size: 14px;
}

.registro-detalhes {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  font-size: 12px;
  color: #67707e;
}
</style>
