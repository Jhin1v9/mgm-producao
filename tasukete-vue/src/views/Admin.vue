<template>
  <div class="admin-container">
    <div class="header">
      <h1>Painel Admin</h1>
      <button @click="$router.push('/workspace')" class="btn-voltar">Voltar</button>
    </div>

    <div class="card">
      <h2>Usuários</h2>
      <div v-if="usuarios.length === 0" class="vazio">
        Nenhum usuário cadastrado
      </div>
      <div v-else class="lista">
        <div v-for="u in usuarios" :key="u.id" class="usuario">
          <div class="info">
            <strong>{{ u.nome }}</strong>
            <span>Matrícula: {{ u.matricula }}</span>
            <span v-if="u.nivel">Nível: {{ u.nivel }}</span>
          </div>
          <div class="acoes">
            <select 
              v-if="podeAlterar(u)" 
              v-model="u.role"
              @change="alterarNivel(u)"
            >
              <option value="operario">Operário</option>
              <option value="supervisor">Supervisor</option>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
            </select>
            <span v-else class="badge">{{ u.role }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const usuarios = ref([])

onMounted(async () => {
  await carregarUsuarios()
})

const carregarUsuarios = async () => {
  usuarios.value = await auth.getUsuarios()
}

const podeAlterar = (alvo) => {
  if (alvo.id === auth.user?.id) return false
  if (auth.user?.role === 'owner') return true
  if (auth.user?.role === 'admin' && ['supervisor', 'operario'].includes(alvo.role)) return true
  if (auth.user?.role === 'supervisor' && alvo.role === 'operario') return true
  return false
}

const alterarNivel = async (usuario) => {
  const niveis = { owner: 100, admin: 80, supervisor: 60, operario: 40 }
  usuario.nivel = niveis[usuario.role]
  usuario.alteradoPor = auth.user.nome
  usuario.alteradoEm = Date.now()

  await auth.salvarUsuario(usuario)
  alert(`${usuario.nome} agora é ${usuario.role}`)
}
</script>

<style scoped>
.admin-container {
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

.btn-voltar {
  padding: 10px 20px;
  background: #6b7280;
  color: white;
  border-radius: 8px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
}

.vazio {
  text-align: center;
  color: #67707e;
  padding: 40px;
}

.lista {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.usuario {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f9fafb;
  border-radius: 8px;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info span {
  font-size: 13px;
  color: #67707e;
}

.acoes select {
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
}

.badge {
  padding: 6px 12px;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}
</style>
