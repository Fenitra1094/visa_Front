import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    // Autoriser les requêtes depuis ngrok
    // Accepte tous les hosts ngrok-free.app et localhost
    allowedHosts: ['.ngrok-free.app', 'localhost', '127.0.0.1'],
    hmr: {
      host: 'localhost',
      protocol: 'ws'
    }
  }
})
