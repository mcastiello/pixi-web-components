const pnpmPackagesToTransform = [
  'earcut',
  '@pixi\\+colord',
  '@esotericsoftware\\+spine-(?:canvas|core|pixi-v8)',
].join('|');

module.exports = {
  testEnvironment: 'jsdom',
  testMatch: [
    '<rootDir>/packages/**/*.{test,spec}.{js,cjs,mjs,ts,cts,mts}',
    '<rootDir>/docs/**/*.{test,spec}.{js,cjs,mjs,ts,cts,mts}',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '<rootDir>/docs/e2e/'],
  setupFiles: ['<rootDir>/jest.setup.cjs', 'jest-canvas-mock'],
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
  transform: {
    '^.+\\.[cm]?[jt]s$': [
      '@swc/jest',
      {
        jsc: { target: 'es2022', parser: { syntax: 'typescript' } },
        module: { type: 'commonjs' },
      },
    ],
  },
  transformIgnorePatterns: [
    `/node_modules/\\.pnpm/(?!(${pnpmPackagesToTransform})@)`,
    '/node_modules/(?!\\.pnpm|earcut|@pixi/colord|@esotericsoftware/spine-(?:canvas|core|pixi-v8))',
  ],
  collectCoverageFrom: [
    'packages/*/src/**/*.ts',
    '!**/*.{test,spec}.ts',
    '!**/index.ts',
    '!**/types/**',
  ],
  coverageReporters: ['text', 'lcov'],
};
