import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/firstmessenger/', 
  server: {
    port: 5173, 
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/connection': {
        target: 'ws://localhost:8080',
        ws: true,
      },
    },
  },
});