import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    // Permet l'accès depuis le réseau local (votre téléphone)
    host: true, 
  }
})
