import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';
import { resolve } from 'path';

export default defineConfig({
  plugins: [glsl()],
  server: {
    allowedHosts: [
      '.ngrok-free.app'
    ]
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        matrusneha: resolve(__dirname, 'products/matrusneha.html'),
        garbhika: resolve(__dirname, 'products/garbhika.html'),
      }
    }
  }
});