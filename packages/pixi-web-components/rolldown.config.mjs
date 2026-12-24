import { defineConfig } from 'rolldown';

export default defineConfig({
  input: 'src/index.ts',
  external: [
    '@mcastiello/html-context',
    '@mcastiello/simple-store',
    /^pixi\.js(?:\/|$)/,
  ],
  output: [
    { file: 'dist/index.js', format: 'esm', sourcemap: true },
    { file: 'dist/index.cjs', format: 'cjs', sourcemap: true },
  ],
});
