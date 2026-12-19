<template>
  <svg :width="size" :height="size" viewBox="0 0 100 100" class="fanuc-logo" :class="{ animado: animado }">
    <!-- Base -->
    <rect x="30" y="82" width="40" height="10" rx="3" fill="#B45309"/>
    <rect x="30" y="82" width="40" height="4" rx="2" fill="#92400E" opacity="0.5"/>

    <!-- Coluna (J1) -->
    <rect x="42" y="58" width="16" height="26" rx="4" fill="#F59E0B"/>
    <rect x="42" y="58" width="6" height="26" rx="3" fill="#FBBF24" opacity="0.7"/>

    <!-- Junta J1 -->
    <circle cx="50" cy="58" r="9" fill="#D97706"/>
    <circle cx="50" cy="58" r="4" fill="#92400E"/>

    <!-- Braço superior (J2) -->
    <g :class="animado ? 'braco-sup' : ''">
      <rect x="46" y="24" width="12" height="38" rx="5" fill="#F59E0B" transform="rotate(20 50 58)"/>
      <rect x="46" y="24" width="4" height="38" rx="2" fill="#FBBF24" opacity="0.7" transform="rotate(20 50 58)"/>
    </g>

    <!-- Junta J2 -->
    <circle cx="66" cy="36" r="7" fill="#D97706"/>
    <circle cx="66" cy="36" r="3" fill="#92400E"/>

    <!-- Braço inferior (J3) -->
    <g :class="animado ? 'braco-inf' : ''">
      <rect x="60" y="18" width="9" height="26" rx="4" fill="#F59E0B" transform="rotate(-40 66 36)"/>
    </g>

    <!-- Pulso (J4/J5) -->
    <circle cx="76" cy="30" r="5" fill="#D97706"/>

    <!-- Tocha de solda -->
    <g :class="animado ? 'tocha' : ''">
      <rect x="73" y="28" width="10" height="4" rx="2" fill="#4B5563" transform="rotate(30 76 30)"/>
      <!-- Arco de solda -->
      <g v-if="soldando" class="arco">
        <circle cx="88" cy="42" r="3" fill="#60A5FA"/>
        <circle cx="88" cy="42" r="6" fill="#93C5FD" opacity="0.5"/>
        <circle cx="88" cy="42" r="10" fill="#BFDBFE" opacity="0.2"/>
      </g>
      <circle v-if="soldando" cx="88" cy="42" r="1.5" fill="#FFF"/>
    </g>

    <!-- Detalhes FANUC: faixa preta caracteristica -->
    <rect x="42" y="66" width="16" height="4" fill="#1C2330"/>

    <!-- Painel -->
    <rect x="44" y="60" width="12" height="4" rx="1" fill="#374151"/>
    <circle cx="47" cy="62" r="1.2" fill="#22C55E"/>
    <circle cx="51" cy="62" r="1.2" fill="#F59E0B"/>
  </svg>
</template>

<script setup>
defineProps({
  size: { type: Number, default: 48 },
  animado: { type: Boolean, default: true },
  soldando: { type: Boolean, default: true }
})
</script>

<style scoped>
.fanuc-logo { display: inline-block; }

@keyframes solda-pulso {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.arco { animation: solda-pulso 0.4s ease-in-out infinite; }

@keyframes braco-swing {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-3deg); }
}

.animado .braco-sup { 
  animation: braco-swing 4s ease-in-out infinite; 
  transform-origin: 50px 58px;
}

.animado .braco-inf { 
  animation: braco-swing 4s ease-in-out infinite reverse; 
  transform-origin: 66px 36px;
}

.animado .tocha {
  animation: solda-pulso 0.8s ease-in-out infinite;
}

.fanuc-logo:hover .arco {
  animation: solda-pulso 0.15s ease-in-out infinite;
}
</style>
