import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',

    setupFiles: [
      './tests/setup/test-env.ts',
    ],

    fileParallelism: false,

    isolate: true,
  },
});