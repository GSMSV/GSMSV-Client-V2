import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.API_E2E_PORT ?? 4183);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid API_E2E_PORT');
const baseURL = `http://127.0.0.1:${port}`;
const outDir = 'node_modules/.tmp/api-preview';

export default defineConfig({
  testDir: './e2e',
  outputDir: 'test-results/api',
  testMatch: '**/*.api.ts',
  use: { ...devices['Desktop Chrome'], baseURL, serviceWorkers: 'block' },
  webServer: {
    command: `npx vite build --outDir ${outDir} && npx vite preview --host 127.0.0.1 --outDir ${outDir} --port ${port} --strictPort`,
    env: {
      VITE_DATA_MODE: 'api',
      VITE_API_ORIGIN: '',
      // Never forward a missed mock to a shared environment.
      API_PROXY_TARGET: 'http://127.0.0.1:1',
    },
    url: baseURL,
    timeout: 180_000,
  },
});
