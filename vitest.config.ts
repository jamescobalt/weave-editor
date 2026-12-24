import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts so tests run without the React and Tailwind
// build plugins.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
