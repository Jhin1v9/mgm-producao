<template>
  <button 
    @click="onClick" 
    @mouseenter="revelar"
    class="theme-toggle"
    :class="{ 'dark': temaStore.isEscuro, 'visivel': visivel }"
    :title="temaStore.isEscuro ? 'Mudar para tema claro' : 'Mudar para tema escuro'"
  >
    <div class="toggle-track">
      <div class="toggle-thumb">
        <!-- Sol -->
        <svg v-if="!temaStore.isEscuro" class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>

        <!-- Lua -->
        <svg v-else class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </div>
    </div>
  </button>
</template>

<script setup>
import { ref } from 'vue'
import { useTemaStore } from '../stores/tema'

const temaStore = useTemaStore()

// Modo fantasma: quase invisivel, aparece ao clicar/passar o mouse
const visivel = ref(false)
let esconderTimer = null

function revelar() {
  visivel.value = true
  clearTimeout(esconderTimer)
  esconderTimer = setTimeout(() => { visivel.value = false }, 3000)
}

function onClick() {
  revelar()
  temaStore.toggleTema()
}
</script>

<style scoped>
.theme-toggle {
  opacity: 0.18;
  transition: opacity 0.5s ease;
}

.theme-toggle.visivel,
.theme-toggle:active {
  opacity: 1;
}

.theme-toggle {
  width: 60px;
  height: 32px;
  border-radius: 16px;
  border: none;
  cursor: pointer;
  padding: 2px;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #87CEEB, #E0F6FF);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.theme-toggle.dark {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
}

.toggle-track {
  width: 100%;
  height: 100%;
  border-radius: 14px;
  position: relative;
  overflow: hidden;
}

.toggle-thumb {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  position: absolute;
  top: 0;
  left: 0;
}

.theme-toggle.dark .toggle-thumb {
  transform: translateX(28px);
  background: #f5f6f8;
}

.icon-sun {
  width: 18px;
  height: 18px;
  color: #f59e0b;
  animation: sun-rotate 20s linear infinite;
}

.icon-moon {
  width: 18px;
  height: 18px;
  color: #6366f1;
  animation: moon-sway 3s ease-in-out infinite;
}

@keyframes sun-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes moon-sway {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-10deg); }
  75% { transform: rotate(10deg); }
}

.theme-toggle:hover {
  transform: scale(1.05);
}

.theme-toggle:active {
  transform: scale(0.95);
}
</style>
