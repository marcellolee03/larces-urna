import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { apuracao } from './server/apuracao'

export default defineConfig({
  plugins: [react(), tailwindcss(), apuracao()],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/src/data/apuracao/**'],
    },
    watch: {
      ignored: ['**/src/data/apuracao/**'],
    },
  },
})
