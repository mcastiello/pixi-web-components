import { defineConfig } from 'rolldown';

export default defineConfig({
  input: 'src/index.ts',
  platform: 'neutral',
  external: [
    '@mcastiello/pixi-web-components',
    '@mcastiello/simple-store',
    'gsap',
  ],
  output: [
    { file: 'dist/index.cjs', format: 'cjs', sourcemap: true },
    { file: 'dist/index.js', format: 'esm', sourcemap: true },
  ],
});
