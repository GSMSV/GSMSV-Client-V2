import { defineConfig, devices } from '@playwright/test';

// 여러 worktree에서 동시에 돌려도 서로의 서버를 쓰지 않도록 포트를 바꿀 수 있다(E2E_PORT).
const port = Number(process.env.E2E_PORT || 4173);
// 잘못된 값은 기본 포트로 조용히 바꾸지 않고 바로 알린다(엉뚱한 서버를 검사하지 않게).
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`E2E_PORT must be a port number (1-65535), got "${process.env.E2E_PORT}"`);
}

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
    env: { VITE_DATA_MODE: 'demo', VITE_API_ORIGIN: '' },
    port,
    // 이미 떠 있는 서버가 이 작업 트리의 빌드라는 보장이 없으므로 기본은 항상 새로 빌드해 띄운다.
    // 같은 트리에서 반복 실행할 때만 E2E_REUSE_SERVER=1로 재사용한다.
    reuseExistingServer: process.env.E2E_REUSE_SERVER === '1',
    timeout: 180_000,
  },
});
