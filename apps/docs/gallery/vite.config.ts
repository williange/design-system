import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Prévia estática (arquivos relativos) pra publicar como artefato.
export default defineConfig({
  root: __dirname,
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
