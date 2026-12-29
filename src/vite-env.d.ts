/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_MODE?: 'demo' | 'api';
  readonly VITE_API_ORIGIN?: string;
  /** Vercel이 Vite 빌드에 자동으로 넣는 배포 환경(production·preview·development). 로컬·CI 빌드에는 없다. */
  readonly VITE_VERCEL_ENV?: string;
}
