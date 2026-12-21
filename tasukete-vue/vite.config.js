import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  cacheDir: false,
  build: {
    chunkSizeWarningLimit: 1000,
    // Force rebuild: 1797862850
  },
})
