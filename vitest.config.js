import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // a pretend browser, so components can be tested
    setupFiles: ['./tests/setup.js'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
