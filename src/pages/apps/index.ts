import { lazy } from 'react';

export const AppsListPage = lazy(() => import('./ui/AppsListPage'));
export const TeamAppsListPage = lazy(() => import('./ui/TeamAppsListPage'));
export const AppCreateSourcePage = lazy(() => import('./ui/AppCreateSourcePage'));
export const AppCreateServicePage = lazy(() => import('./ui/AppCreateServicePage'));
export const AppSettingsPage = lazy(() => import('./ui/AppSettingsPage'));
export const AppOverviewPage = lazy(() => import('./ui/AppOverviewPage'));
export const loadAppRoutes = () => import('./demoRoutes');
