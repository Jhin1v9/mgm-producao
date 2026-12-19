<template>
  <div class="food-icon-container" :class="tipo">
    <!-- Pão/Bread -->
    <svg v-if="tipo === 'pao'" viewBox="0 0 100 100" class="food-svg">
      <ellipse cx="50" cy="60" rx="35" ry="25" fill="#D2691E" class="bread-body"/>
      <ellipse cx="50" cy="55" rx="30" ry="20" fill="#F4A460" class="bread-top"/>
      <path d="M 30 45 Q 35 40 40 45" stroke="#8B4513" stroke-width="2" fill="none" class="bread-detail"/>
      <path d="M 45 42 Q 50 37 55 42" stroke="#8B4513" stroke-width="2" fill="none" class="bread-detail"/>
      <path d="M 60 45 Q 65 40 70 45" stroke="#8B4513" stroke-width="2" fill="none" class="bread-detail"/>
      <!-- Steam -->
      <path d="M 40 30 Q 42 25 40 20" stroke="#999" stroke-width="2" fill="none" class="steam" opacity="0.6"/>
      <path d="M 50 28 Q 52 23 50 18" stroke="#999" stroke-width="2" fill="none" class="steam" opacity="0.6"/>
      <path d="M 60 30 Q 62 25 60 20" stroke="#999" stroke-width="2" fill="none" class="steam" opacity="0.6"/>
    </svg>

    <!-- Pizza -->
    <svg v-else-if="tipo === 'pizza'" viewBox="0 0 100 100" class="food-svg">
      <path d="M 50 20 L 20 80 L 80 80 Z" fill="#FFD700" class="pizza-cheese"/>
      <path d="M 50 20 L 20 80 L 80 80 Z" fill="none" stroke="#D2691E" stroke-width="8" class="pizza-crust"/>
      <circle cx="45" cy="50" r="6" fill="#DC2626" class="pepperoni"/>
      <circle cx="55" cy="65" r="6" fill="#DC2626" class="pepperoni"/>
      <circle cx="40" cy="70" r="5" fill="#DC2626" class="pepperoni"/>
      <circle cx="60" cy="45" r="5" fill="#16A34A" class="pepper"/>
      <circle cx="35" cy="60" r="4" fill="#16A34A" class="pepper"/>
      <!-- Cheese drip -->
      <path d="M 30 75 Q 32 82 35 78" fill="#FFD700" class="cheese-drip"/>
      <path d="M 65 78 Q 67 85 70 80" fill="#FFD700" class="cheese-drip"/>
    </svg>

    <!-- Café/Coffee -->
    <svg v-else-if="tipo === 'cafe'" viewBox="0 0 100 100" class="food-svg">
      <path d="M 25 40 L 25 75 Q 25 85 35 85 L 65 85 Q 75 85 75 75 L 75 40 Z" fill="#8B4513" class="cup"/>
      <path d="M 75 45 Q 90 45 90 55 Q 90 65 75 65" fill="none" stroke="#8B4513" stroke-width="4" class="handle"/>
      <ellipse cx="50" cy="40" rx="25" ry="5" fill="#654321" class="coffee"/>
      <!-- Steam -->
      <path d="M 40 30 Q 42 20 40 15" stroke="#999" stroke-width="3" fill="none" class="steam" opacity="0.7"/>
      <path d="M 50 28 Q 52 18 50 13" stroke="#999" stroke-width="3" fill="none" class="steam" opacity="0.7"/>
      <path d="M 60 30 Q 62 20 60 15" stroke="#999" stroke-width="3" fill="none" class="steam" opacity="0.7"/>
      <!-- Saucer -->
      <ellipse cx="50" cy="90" rx="35" ry="5" fill="#D2691E" class="saucer"/>
    </svg>

    <!-- Default: sanduíche -->
    <svg v-else viewBox="0 0 100 100" class="food-svg">
      <path d="M 20 35 Q 20 20 50 20 Q 80 20 80 35 L 80 40 L 20 40 Z" fill="#F4A460" class="bread-top"/>
      <rect x="20" y="40" width="60" height="8" fill="#228B22" class="lettuce"/>
      <rect x="20" y="48" width="60" height="10" fill="#FFD700" class="cheese"/>
      <rect x="20" y="58" width="60" height="12" fill="#8B4513" class="meat"/>
      <path d="M 20 70 L 80 70 L 80 75 Q 80 85 50 85 Q 20 85 20 75 Z" fill="#F4A460" class="bread-bottom"/>
      <!-- Sesame seeds -->
      <circle cx="35" cy="28" r="1.5" fill="#FFF" class="seed"/>
      <circle cx="50" cy="25" r="1.5" fill="#FFF" class="seed"/>
      <circle cx="65" cy="28" r="1.5" fill="#FFF" class="seed"/>
    </svg>
  </div>
</template>

<script setup>
defineProps({
  tipo: {
    type: String,
    default: 'pao'
  }
})
</script>

<style scoped>
.food-icon-container {
  width: 60px;
  height: 60px;
  display: inline-block;
}

.food-svg {
  width: 100%;
  height: 100%;
  animation: food-wiggle 2s ease-in-out infinite;
}

/* Animação de "comendo" - mordida */
@keyframes food-wiggle {
  0%, 100% { 
    transform: rotate(0deg) scale(1); 
  }
  25% { 
    transform: rotate(-5deg) scale(1.05); 
  }
  75% { 
    transform: rotate(5deg) scale(1.05); 
  }
}

/* Animação do vapor */
.steam {
  animation: steam-rise 2s ease-in-out infinite;
}

.steam:nth-child(1) { animation-delay: 0s; }
.steam:nth-child(2) { animation-delay: 0.3s; }
.steam:nth-child(3) { animation-delay: 0.6s; }

@keyframes steam-rise {
  0% { 
    opacity: 0.6; 
    transform: translateY(0); 
  }
  50% { 
    opacity: 0.3; 
    transform: translateY(-5px); 
  }
  100% { 
    opacity: 0; 
    transform: translateY(-10px); 
  }
}

/* Animação da pizza - derretendo queijo */
.cheese-drip {
  animation: cheese-melt 3s ease-in-out infinite;
}

@keyframes cheese-melt {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(3px); }
}

/* Animação da xícara - balançando */
.cup {
  animation: cup-sway 3s ease-in-out infinite;
  transform-origin: bottom center;
}

@keyframes cup-sway {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-2deg); }
  75% { transform: rotate(2deg); }
}

/* Hover effect */
.food-icon-container:hover .food-svg {
  animation: food-excited 0.5s ease-in-out;
}

@keyframes food-excited {
  0%, 100% { transform: scale(1); }
  25% { transform: scale(1.2) rotate(-10deg); }
  75% { transform: scale(1.2) rotate(10deg); }
}
</style>
