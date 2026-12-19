<template>
  <div class="producao-container">
    <div class="header">
      <h1>Produção</h1>
      <button @click="logout" class="btn-logout">Sair</button>
    </div>

    <div class="user-info">
      <p>Olá, {{ auth.userNome }} ({{ auth.userRole }})</p>
    </div>

    <div class="card">
      <h2>Registrar Peça</h2>
      <div class="botoes">
        <button @click="registrar('boa')" class="btn-boa">BOA +1</button>
        <button @click="registrar('defeito')" class="btn-defeito">DEFEITO</button>
        <button @click="registrar('retrabalho')" class="btn-retrabalho">RETRABALHO</button>
        <button @click="registrar('parada')" class="btn-parada">PARADA</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const registrar = (tipo) => {
  console.log('Registrar:', tipo)
  // Implementar lógica de registro
}

const logout = () => {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.producao-container {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-logout {
  padding: 10px 20px;
  background: #dc2626;
  color: white;
  border-radius: 8px;
}

.user-info {
  margin-bottom: 20px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}

.botoes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.botoes button {
  padding: 30px;
  border-radius: 12px;
  font-size: 18px;
  font-weight: bold;
  color: white;
}

.btn-boa { background: #16a34a; }
.btn-defeito { background: #dc2626; }
.btn-retrabalho { background: #d97706; }
.btn-parada { background: #4b5563; }
</style>
