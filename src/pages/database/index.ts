import { lazy } from 'react';

export const DatabaseListPage = lazy(() => import('./ui/DatabaseListPage'));
export const DatabaseCreatePage = lazy(() => import('./ui/DatabaseCreatePage'));
export const DatabaseDetailPage = lazy(() => import('./ui/DatabaseDetailPage'));
export const DatabaseBackupsPage = lazy(() => import('./ui/DatabaseBackupsPage'));
export const DatabaseSettingsPage = lazy(() => import('./ui/DatabaseSettingsPage'));
export const DatabaseQueryDemoPage = lazy(() => import('./ui/DatabaseQueryDemoPage'));
export const DedicatedDatabaseRequestPage = lazy(() => import('./ui/DedicatedDatabaseRequestPage'));
