import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // Vitest configuration
  // Docs: https://vitest.dev/config/
  test: {
    // Run tests in a Node.js-like environment (no browser DOM needed for carbon.js)
    environment: 'node',

    // Allow `describe`, `it`, `expect` etc. without importing them in each file
    globals: true,

    // Only run files matching this pattern
    include: ['src/**/*.test.js', 'src/**/*.test.ts', 'src/**/*.spec.js'],

    // Coverage configuration (used by `npm run coverage`)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/lib/**'],
      exclude: ['src/lib/supabase.js'],
    },
  },
})