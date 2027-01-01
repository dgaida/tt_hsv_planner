import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Ab Node 25 ist ein eigenes globales localStorage aktiv, das das von jsdom verdeckt.
// Ältere Node-Versionen (z. B. Node 20 in der CI) kennen die Option nicht.
const disableNodeWebStorage = process.allowedNodeEnvironmentFlags.has('--experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : [];

export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'jsdom',
    globals: true,
    // Feste Zeitzone, damit Uhrzeit-Tests überall gleich laufen (wie in der CI)
    env: { TZ: 'UTC' },
    pool: 'forks',
    poolOptions: {
      forks: { execArgv: disableNodeWebStorage },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx'],
    },
  },
});
