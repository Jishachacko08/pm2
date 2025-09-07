import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/pm_react_laravel/',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://wiinnova.com/pm_react_laravel/backend/public/api',
        changeOrigin: true,
        secure: false, // Only if your SSL is self-signed
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
});

