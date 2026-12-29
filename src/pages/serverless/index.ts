import { lazy } from 'react';

export const ServerlessListPage = lazy(() => import('./ui/ServerlessListPage'));
export const loadServerlessRoutes = () => import('./routes');
