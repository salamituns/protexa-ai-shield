import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist-marketing',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.marketing.html'),
      },
    },
  },
  define: {
    __MARKETING_MODE__: true,
  },
  server: {
    port: 3000,
    open: '/',
    fs: {
      allow: ['..']
    }
  },
});
