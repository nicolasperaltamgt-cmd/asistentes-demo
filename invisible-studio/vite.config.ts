import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// SINGLE=1 genera un único HTML autocontenido (para compartir o subir por arrastre).
export default defineConfig({
  base: './',
  plugins: process.env.SINGLE ? [viteSingleFile()] : [],
  build: { chunkSizeWarningLimit: 900, assetsInlineLimit: process.env.SINGLE ? 100_000_000 : 4096 },
});
