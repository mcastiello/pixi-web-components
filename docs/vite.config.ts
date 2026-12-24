import { defineConfig } from 'vite';

export default defineConfig({
  base: '/pixi-web-components/',
  resolve: { dedupe: ['pixi.js'] },
});
