import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:4173';
const baseURL = `${origin}/pixi-web-components/`;

export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/storybook.spec.ts',
  fullyParallel: true,
  workers: 2,
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    viewport: { width: 1280, height: 900 },
    launchOptions: {
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    },
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  },
});
