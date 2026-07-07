import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3110,
    proxy: {
      '/api': {
        target: 'https://api.minimaxi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/token': {
        target: 'https://token.sensenova.cn',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/token/, '')
      }
    }
  }
})
