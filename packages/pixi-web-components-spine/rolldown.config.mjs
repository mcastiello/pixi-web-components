import { defineConfig } from 'rolldown';

const input = 'src/index.ts';
const peers = ['pixi.js', '@mcastiello/pixi-web-components'];

export default defineConfig([
  {
    input,
    platform: 'node',
    // Bundle the ESM-only Pixi and Canvas runtimes for CommonJS consumers.
    external: [...peers, '@esotericsoftware/spine-core'],
    output: { file: 'dist/index.cjs', format: 'cjs', sourcemap: true },
  },
  {
    input,
    platform: 'neutral',
    external: [
      ...peers,
      '@esotericsoftware/spine-core',
      '@esotericsoftware/spine-pixi-v8',
    ],
    output: { file: 'dist/index.js', format: 'esm', sourcemap: true },
  },
]);
