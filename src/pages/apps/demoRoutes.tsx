import { lazy, Suspense } from 'react';
import { Navigate, Outlet, type RouteObject } from 'react-router';
import { isDemoMode } from '../../shared/demo';
import { DemoAppRouteLoading } from './ui/DemoAppRouteLoading';
import { DemoStoppedAppLayout, DemoStoppedAppLoading } from './ui/DemoStoppedAppLayout';

const DemoAppOverviewPage = lazy(() => import('./ui/DemoAppOverviewPage').then(module => ({ default: module.DemoAppOverviewPage })));
const DemoAppSettingsPage = lazy(() => import('./ui/DemoAppOverviewPage').then(module => ({ default: module.DemoAppSettingsPage })));
const DemoAddServicePage = lazy(() => import('./ui/DemoAppOverviewPage').then(module => ({ default: module.DemoAddServicePage })));
const DemoServicePage = lazy(() => import('./ui/DemoServicePage'));
const DemoStoppedAppContent = lazy(() => import('./ui/DemoServicePage').then(module => ({ default: module.DemoStoppedAppContent })));

function DemoAppsRoute() {
  return isDemoMode() ? <Outlet /> : <Navigate to="/apps" replace />;
}

export const demoAppRoutes: RouteObject[] = [{
  Component: DemoAppsRoute,
  children: [
    { path: '/apps/:appId/demo', element: <Suspense fallback={<DemoAppRouteLoading page="overview" />}><DemoAppOverviewPage /></Suspense> },
    { path: '/apps/:appId/demo-settings', element: <Suspense fallback={<DemoAppRouteLoading page="app-settings" />}><DemoAppSettingsPage /></Suspense> },
    { path: '/apps/:appId/services/new', element: <Suspense fallback={<DemoAppRouteLoading page="add-service" />}><DemoAddServicePage /></Suspense> },
    { path: '/apps/:appId/services/:serviceId/:tab?', element: <Suspense fallback={<DemoAppRouteLoading page="service" />}><DemoServicePage /></Suspense> },
    {
      path: '/public/:appId/stopped',
      element: (
        <DemoStoppedAppLayout>
          <Suspense fallback={<DemoStoppedAppLoading />}><DemoStoppedAppContent /></Suspense>
        </DemoStoppedAppLayout>
      ),
    },
  ],
}];
