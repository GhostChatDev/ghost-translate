import { defineConfig } from 'vitest/config';

// The app's build root is `client/` (see vite.config.ts), so vitest must be told
// about the tests that live at the repository root in `tests/`.
export default defineConfig({
  test: {
    root: '.',
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
