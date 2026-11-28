import { defineConfig, devices } from '@playwright/test';

const port = 4173;

/**
 * 리팩터링 회귀 검사용 스모크 테스트. 빌드한 앱을 `vite preview`로 띄우고
 * Figma 목데이터(`?demo=fixture`) 상태에서 화면을 돌아다니며 오류가 없는지 본다.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 10 * 60_000,
  fullyParallel: false,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    port,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
