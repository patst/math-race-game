import { defineConfig } from 'vitest/config';

// Relative asset paths, so the build runs from any sub-path (e.g. GitHub Pages).
export default defineConfig({ base: './', test: { include: ['src/**/*.test.ts'] } });
