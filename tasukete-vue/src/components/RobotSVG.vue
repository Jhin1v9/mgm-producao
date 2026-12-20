<template>
  <svg :width="size" :height="size * 1.2" viewBox="0 0 100 120" class="robot-svg" :class="status">
    <!-- Base -->
    <rect x="30" y="90" width="40" height="25" rx="5" fill="#ff6b35"/>
    <rect x="35" y="85" width="30" height="10" rx="3" fill="#e55a2b"/>

    <!-- Braço inferior (animado quando soldando) -->
    <g class="arm-lower" :class="{ welding: status === 'soldando' }">
      <rect x="42" y="55" width="16" height="40" rx="8" fill="#ff6b35" transform="rotate(-15 50 90)"/>
    </g>

    <!-- Junta -->
    <circle cx="50" cy="55" r="10" fill="#e55a2b"/>
    <circle cx="50" cy="55" r="5" fill="#fff"/>

    <!-- Braço superior -->
    <g class="arm-upper" :class="{ welding: status === 'soldando' }">
      <rect x="35" y="25" width="12" height="35" rx="6" fill="#ff6b35" transform="rotate(20 50 55)"/>
    </g>

    <!-- Punho -->
    <circle cx="35" cy="25" r="7" fill="#ff6b35"/>

    <!-- Tocha de solda -->
    <rect x="28" y="10" width="6" height="18" rx="2" fill="#666" transform="rotate(20 35 25)"/>

    <!-- Faísca de solda (só quando soldando) -->
    <g v-if="status === 'soldando'" class="weld-spark">
      <circle cx="25" cy="8" r="2" fill="#ffd700" class="spark s1"/>
      <circle cx="20" cy="5" r="1.5" fill="#ff6b35" class="spark s2"/>
      <circle cx="30" cy="3" r="1" fill="#ffd700" class="spark s3"/>
      <circle cx="22" cy="2" r="1.5" fill="#ff6b35" class="spark s4"/>
      <circle cx="28" cy="0" r="1" fill="#ffd700" class="spark s5"/>
    </g>

    <!-- Efeito de glow quando soldando -->
    <circle v-if="status === 'soldando'" cx="25" cy="8" r="8" fill="#ffd700" opacity="0.3" class="glow"/>
  </svg>
</template>

<script setup>
defineProps({
  size: { type: Number, default: 60 },
  status: { type: String, default: 'idle' } // idle, soldando, ajustando, pausa, offline
})
</script>

<style scoped>
.robot-svg { transition: all 0.3s; }

/* Animação do braço quando soldando */
.arm-lower.welding {
  animation: weldMove 0.5s ease-in-out infinite;
  transform-origin: 50px 90px;
}

.arm-upper.welding {
  animation: weldMove 0.5s ease-in-out infinite reverse;
  transform-origin: 50px 55px;
}

@keyframes weldMove {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-2deg); }
}

/* Faíscas de solda */
.weld-spark .spark {
  animation: sparkFly 0.6s ease-out infinite;
  opacity: 0;
}

.spark.s1 { animation-delay: 0s; }
.spark.s2 { animation-delay: 0.1s; }
.spark.s3 { animation-delay: 0.2s; }
.spark.s4 { animation-delay: 0.3s; }
.spark.s5 { animation-delay: 0.4s; }

@keyframes sparkFly {
  0% { opacity: 1; transform: translate(0, 0) scale(1); }
  100% { opacity: 0; transform: translate(-5px, -8px) scale(0.3); }
}

/* Glow pulsante */
.glow {
  animation: glowPulse 0.5s ease-in-out infinite;
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.2); }
}

/* Estados */
.robot-svg.soldando { filter: drop-shadow(0 0 8px rgba(255, 215, 0, 0.5)); }
.robot-svg.ajustando { filter: drop-shadow(0 0 8px rgba(255, 107, 53, 0.5)); }
.robot-svg.pausa, .robot-svg.offline { opacity: 0.5; }
</style>
