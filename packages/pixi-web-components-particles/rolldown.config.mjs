import { defineConfig } from 'rolldown';

export default defineConfig({
  input: 'src/index.ts',
  platform: 'neutral',
  external: ['@mcastiello/pixi-web-components', 'pixi.js'],
  output: [
    { file: 'dist/index.cjs', format: 'cjs', sourcemap: true },
    { file: 'dist/index.js', format: 'esm', sourcemap: true },
  ],
});
