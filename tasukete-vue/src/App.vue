<template>
  <div id="app">
    <ThemeToggle class="theme-toggle-fixed" />
    <router-view />
    <ReportarBug />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useTemaStore } from './stores/tema'
import ThemeToggle from './components/ThemeToggle.vue'
import ReportarBug from './components/ReportarBug.vue'

const temaStore = useTemaStore()

onMounted(() => {
  temaStore.init()
})
</script>

<style>
/* ===== VARIÁVEIS DE TEMA ===== */
:root {
  /* Tema Claro */
  --bg: #f5f6f8;
  --bg-secondary: #ffffff;
  --card: #ffffff;
  --card-hover: #f9fafb;
  --border: #d5d9e0;
  --txt: #1c2330;
  --txt-secondary: #67707e;
  --txt-muted: #9ca3af;
  --orange: #e87722;
  --orange-light: #f59e0b;
  --orange-dark: #c95f14;
  --green: #16a34a;
  --red: #dc2626;
  --yellow: #d97706;
  --blue: #3b82f6;
  --shadow: rgba(0, 0, 0, 0.1);
  --shadow-lg: rgba(0, 0, 0, 0.15);
  --glass-bg: rgba(255, 255, 255, 0.7);
  --glass-border: rgba(255, 255, 255, 0.3);
}

/* Tema Escuro */
.dark {
  --bg: #1a1a2e;
  --bg-secondary: #16213e;
  --card: #1e293b;
  --card-hover: #273548;
  --border: #334155;
  --txt: #f1f5f9;
  --txt-secondary: #94a3b8;
  --txt-muted: #64748b;
  --orange: #f97316;
  --orange-light: #fb923c;
  --orange-dark: #ea580c;
  --green: #22c55e;
  --red: #ef4444;
  --yellow: #eab308;
  --blue: #60a5fa;
  --shadow: rgba(0, 0, 0, 0.3);
  --shadow-lg: rgba(0, 0, 0, 0.5);
  --glass-bg: rgba(30, 41, 59, 0.8);
  --glass-border: rgba(255, 255, 255, 0.1);
}

/* ===== BASE ===== */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: Arial, Helvetica, sans-serif;
  background: var(--bg);
  color: var(--txt);
  min-height: 100vh;
  user-select: none;
  touch-action: pan-y;
  overflow-x: hidden;
  -webkit-text-size-adjust: 100%;
  -webkit-overflow-scrolling: touch;
  transition: background-color 0.3s ease, color 0.3s ease;
}

#app {
  min-height: 100vh;
  transition: background-color 0.3s ease;
}

.theme-toggle-fixed {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 1000;
}

/* ===== COMPONENTES COM TEMA ===== */
.card {
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--txt);
  transition: all 0.3s ease;
}

.card:hover {
  background: var(--card-hover);
  box-shadow: 0 4px 12px var(--shadow);
}

.btn-primary {
  background: var(--orange);
  color: white;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: var(--orange-light);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--shadow);
}

.btn-primary:active {
  transform: translateY(0);
}

/* ===== GLASSMORPHISM COM TEMA ===== */
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  box-shadow: 0 8px 32px var(--shadow);
}

/* ===== NEUMORPHISM COM TEMA ===== */
.neumorphic {
  background: var(--bg);
  box-shadow: 
    8px 8px 16px var(--shadow),
    -8px -8px 16px var(--glass-bg);
}

.neumorphic-btn {
  background: var(--bg);
  box-shadow: 
    6px 6px 12px var(--shadow),
    -6px -6px 12px var(--glass-bg);
  transition: all 0.2s ease;
}

.neumorphic-btn:hover {
  box-shadow: 
    4px 4px 8px var(--shadow),
    -4px -4px 8px var(--glass-bg);
}

.neumorphic-btn:active {
  box-shadow: 
    inset 4px 4px 8px var(--shadow),
    inset -4px -4px 8px var(--glass-bg);
}

/* ===== ANIMAÇÕES DE TRANSIÇÃO DE TEMA ===== */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ===== SCROLLBAR PERSONALIZADA ===== */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg);
}

::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--txt-muted);
}

/* ===== SELEÇÃO ===== */
::selection {
  background: var(--orange);
  color: white;
}
</style>

