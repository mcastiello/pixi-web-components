import type { StorybookConfig } from '@storybook/html-vite';

const config: StorybookConfig = {
  framework: '@storybook/html-vite',
  stories: ['../stories/*.stories.js'],
  staticDirs: ['../public'],
  /** Serves the built story assets relative to the Storybook entry. */
  viteFinal(config) {
    return { ...config, base: './', publicDir: false };
  },
};

export default config;
