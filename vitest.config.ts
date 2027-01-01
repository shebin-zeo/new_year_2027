import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/countdown.ts', 'src/lib/wishes.ts'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        lines: 90,
        functions: 100,
        branches: 80,
        statements: 90,
        perFile: true,
      },
    },
  },
})
