<template>
  <div class="workspace-container">
    <div class="header">
      <h1>Workspace</h1>
      <div>
        <button @click="$router.push('/producao')" class="btn-modo">Modo Operário</button>
        <button @click="logout" class="btn-logout">Sair</button>
      </div>
    </div>

    <div class="user-info">
      <p>Bem-vindo, {{ auth.userNome }} ({{ auth.userRole }})</p>
    </div>

    <div class="grid">
      <div class="card" @click="$router.push('/admin')">
        <h3>Admin</h3>
        <p>Gerenciar usuários</p>
      </div>
      <div class="card">
        <h3>Produção</h3>
        <p>Ver em tempo real</p>
      </div>
      <div class="card">
        <h3>Equipe</h3>
        <p>{{ totalUsuarios }} usuários</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const totalUsuarios = ref(0)

onMounted(async () => {
  const usuarios = await auth.getUsuarios()
  totalUsuarios.value = usuarios.length
})

const logout = () => {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.workspace-container {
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

.btn-modo {
  padding: 10px 20px;
  background: #3b82f6;
  color: white;
  border-radius: 8px;
  margin-right: 10px;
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

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.card:hover {
  border-color: #e87722;
  box-shadow: 0 4px 12px rgba(232,119,34,0.1);
}

.card h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.card p {
  color: #67707e;
  font-size: 14px;
}
</style>
