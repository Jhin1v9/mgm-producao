<template>
  <svg :width="size" :height="size * 1.6" viewBox="0 0 60 100" class="pendant-svg" :class="{ active }">
    <!-- Corpo do pendant -->
    <rect x="5" y="10" width="50" height="80" rx="8" fill="#2a2a2a" stroke="#444" stroke-width="2"/>

    <!-- Tela -->
    <rect x="12" y="18" width="36" height="25" rx="3" fill="#1a1a2e"/>
    <text x="30" y="30" text-anchor="middle" fill="#0f0" font-size="7" font-family="monospace">TEACH</text>
    <text x="30" y="38" text-anchor="middle" fill="#0f0" font-size="5" font-family="monospace">MODO AJUSTE</text>

    <!-- Botões de navegação -->
    <circle cx="20" cy="52" r="4" fill="#444"/>
    <circle cx="40" cy="52" r="4" fill="#444"/>

    <!-- Botões de função -->
    <circle cx="20" cy="65" r="5" fill="#ff6b35"/>
    <circle cx="40" cy="65" r="5" fill="#4a9eff"/>

    <!-- Botão de emergência -->
    <circle cx="30" cy="78" r="4" fill="#dc2626"/>
    <text x="30" y="80" text-anchor="middle" fill="#fff" font-size="4">EMG</text>

    <!-- Joystick -->
    <circle cx="30" cy="90" r="5" fill="#222" stroke="#444" stroke-width="1.5"/>

    <!-- Mão segurando (animada quando ativo) -->
    <g v-if="active" class="hand">
      <ellipse cx="30" cy="95" rx="14" ry="10" fill="#fdbcb4" opacity="0.9"/>
      <ellipse cx="22" cy="92" rx="4" ry="6" fill="#fdbcb4"/>
      <ellipse cx="38" cy="92" rx="4" ry="6" fill="#fdbcb4"/>
    </g>

    <!-- Indicador de atividade -->
    <circle v-if="active" cx="50" cy="15" r="3" fill="#22c55e" class="indicator"/>
  </svg>
</template>

<script setup>
defineProps({
  size: { type: Number, default: 50 },
  active: { type: Boolean, default: false }
})
</script>

<style scoped>
.pendant-svg { transition: all 0.3s; }

.pendant-svg.active {
  filter: drop-shadow(0 0 6px rgba(255, 107, 53, 0.4));
}

/* Mão apertando botões */
.hand {
  animation: pressButton 1s ease-in-out infinite;
}

@keyframes pressButton {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

/* Indicador pulsante */
.indicator {
  animation: blink 1s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}
</style>
