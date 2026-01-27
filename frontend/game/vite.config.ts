import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      "/rpc": {
        target: "https://api.devnet.solana.com",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/rpc/, ""),
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
