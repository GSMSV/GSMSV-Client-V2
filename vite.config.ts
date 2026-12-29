import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

const defaultApiTarget = 'http://localhost:8080';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', ['VITE_', 'API_PROXY_TARGET']);
  const dataMode = env.VITE_DATA_MODE || 'demo';
  if (dataMode !== 'demo' && dataMode !== 'api') throw new Error('VITE_DATA_MODE must be demo or api');
  if (dataMode === 'api' && env.VITE_API_ORIGIN) {
    const url = new URL(env.VITE_API_ORIGIN);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
      throw new Error('VITE_API_ORIGIN must be an HTTP(S) origin without credentials, path, query or hash');
    }
  }
  // 로컬 개발·미리보기에서 API 모드를 명시했을 때만 프록시를 연다.
  // CORS와 별개로 서버의 쿠키 정책과 쓰기 요청 Origin 허용 목록은 확인해야 한다.
  const proxyOptions: ProxyOptions = {
    target: env.API_PROXY_TARGET || defaultApiTarget,
    changeOrigin: true,
    secure: true,
    cookieDomainRewrite: '',
  };
  const apiProxy = dataMode === 'api' && !env.VITE_API_ORIGIN
    ? { '/api/': proxyOptions, '/actuator/health': proxyOptions }
    : undefined;

  return {
    plugins: [react()],
    test: { env: { VITE_DATA_MODE: 'demo', VITE_API_ORIGIN: '' } },
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  };
});
