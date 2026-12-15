import { Analytics } from '@vercel/analytics/react';
import { RouterProvider } from 'react-router';
import { router } from './router';
import { isDemoMode } from '../shared/demo';

// Vercel 빌드에만 자동으로 들어오는 값이다. 로컬·CI 빌드에서는 수집 스크립트가 없어 404가 나므로 켜지 않는다.
const isVercelDeployment = Boolean(import.meta.env.VITE_VERCEL_ENV);

export function App() {
  isDemoMode();
  return (
    <>
      <RouterProvider router={router} />
      {isVercelDeployment && <Analytics />}
    </>
  );
}
