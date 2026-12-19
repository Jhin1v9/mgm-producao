<template>
  <nav class="bottom-nav" aria-label="Navegação principal">
    <button v-for="item in mainItems" :key="item.id"
      @click="$emit('navigate', item.id)"
      :class="{ active: current === item.id }"
      class="bn-item">
      <span class="bn-icon">{{ item.icon }}</span>
      <span class="bn-label">{{ item.label }}</span>
    </button>
    <button @click="$emit('menu')" class="bn-item">
      <span class="bn-icon">☰</span>
      <span class="bn-label">Menu</span>
    </button>
  </nav>
</template>

<script setup>
defineProps({
  current: { type: String, default: 'visao' }
})
defineEmits(['navigate', 'menu'])

const mainItems = [
  { id: 'visao', icon: '📊', label: 'Início' },
  { id: 'producao', icon: '📦', label: 'Produção' },
  { id: 'pedidos', icon: '📋', label: 'Pedidos' },
  { id: 'chat', icon: '💬', label: 'Chat' },
]
</script>

<style scoped>
.bottom-nav {
  position: fixed; bottom: 0; left: 0; right: 0; z-index: 50;
  background: var(--card); border-top: 1px solid var(--border);
  display: flex; justify-content: space-around; padding: 8px 0;
  backdrop-filter: blur(10px);
}
.bn-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  background: none; border: none; cursor: pointer; padding: 8px 16px;
  color: var(--mut); font-size: 11px; border-radius: 8px;
}
.bn-item.active { color: var(--orange); }
.bn-icon { font-size: 22px; }
.bn-label { font-weight: 500; }

@media (min-width: 769px) {
  .bottom-nav { display: none; }
}
</style>
