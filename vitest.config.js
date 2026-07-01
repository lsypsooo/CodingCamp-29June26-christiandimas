import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Point the test root to the tests/ directory
    include: ['tests/**/*.test.js'],
    // Default environment is node; individual test files can override with
    // the // @vitest-environment happy-dom doc-block comment at the top.
    environment: 'node',
    environmentMatchGlobs: [
      // Any test file that uses DOM APIs gets happy-dom automatically
      ['tests/property/theme.property.test.js', 'happy-dom'],
      ['tests/unit/theme.test.js', 'happy-dom'],
      ['tests/unit/greeting.test.js', 'happy-dom'],
      ['tests/property/greeting.property.test.js', 'happy-dom'],
    ],
  },
});
