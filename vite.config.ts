import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: { lib: { entry: 'src/library.ts', formats: ['es'], fileName: 'reactforge' }, rollupOptions: { external: ['react', 'react/jsx-runtime'] } },
  test: { globals: true, include: ['src/**/*.test.tsx'], environment: 'jsdom', setupFiles: ['src/test-setup.ts'] },
});
