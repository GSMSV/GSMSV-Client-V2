import { lazy } from 'react';

export const VMNetworkPage = lazy(() => import('./ui/network/VMNetworkPage'));
export const loadVmRoutes = () => import('./demoRoutes');
