<template>
  <svg 
    :width="size" 
    :height="size" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    stroke-width="2"
    :class="tipo"
  >
    <!-- iPhone -->
    <template v-if="tipo === 'iphone'">
      <rect x="7" y="2" width="10" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12" y2="18"/>
      <circle cx="12" cy="5" r="0.5" fill="currentColor"/>
    </template>

    <!-- Android -->
    <template v-else-if="tipo === 'android-phone'">
      <rect x="6" y="2" width="12" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12" y2="18"/>
      <path d="M8 2l1-2h6l1 2"/>
    </template>

    <!-- iPad/Tablet -->
    <template v-else-if="tipo === 'ipad' || tipo === 'android-tablet'">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
      <line x1="12" y1="18" x2="12" y2="18"/>
    </template>

    <!-- PC/Desktop -->
    <template v-else>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </template>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tipo: {
    type: String,
    default: 'unknown'
  },
  size: {
    type: Number,
    default: 24
  }
})

const cor = computed(() => {
  if (props.tipo.includes('iphone') || props.tipo.includes('ipad')) return '#007AFF'
  if (props.tipo.includes('android')) return '#3DDC84'
  return '#666666'
})
</script>

<style scoped>
svg.iphone, svg.ipad {
  color: #007AFF;
}

svg.android-phone, svg.android-tablet {
  color: #3DDC84;
}

svg.windows-pc, svg.mac-pc, svg.linux-pc {
  color: #666666;
}
</style>
