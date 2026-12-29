import { lazy, Suspense, type ComponentType } from 'react';
import { useParams, type RouteObject } from 'react-router';
import type { VmCreateStep } from './ui/VmCreatePage';

// 라우터는 첫 화면 전에 이 모듈을 불러오므로, 화면 코드는 들어갈 때 lazy로 받는다.
const VmCreatePage = lazy(() => import('./ui/VmCreatePage').then(module => ({ default: module.VmCreatePage })));
const VmMonitoringPage = lazy(() => import('./ui/VmMonitoringPage').then(module => ({ default: module.VmMonitoringPage })));
const VmOverviewPage = lazy(() => import('./ui/VmOverviewPage').then(module => ({ default: module.VmOverviewPage })));
const VmSettingsPage = lazy(() => import('./ui/VmSettingsPage').then(module => ({ default: module.VmSettingsPage })));
const VmSnapshotsPage = lazy(() => import('./ui/VmSnapshotsPage').then(module => ({ default: module.VmSnapshotsPage })));
const TeamVmListPage = lazy(() => import('./ui/TeamVmListPage').then(module => ({ default: module.TeamVmListPage })));
const VMNetworkPage = lazy(() => import('./ui/network/VMNetworkPage'));

function screen(Page: ComponentType) {
  return <Suspense fallback={null}><Page /></Suspense>;
}

function CreateRoute({ owner, step }: { owner: 'personal' | 'team'; step: VmCreateStep }) {
  const { teamId } = useParams<{ teamId: string }>();
  return <Suspense fallback={null}><VmCreatePage key={teamId ?? owner} owner={owner} step={step} /></Suspense>;
}

export const demoVmRoutes: RouteObject[] = [
  { path: '/vms/new', element: <CreateRoute owner="personal" step="spec" /> },
  { path: '/vms/new/details', element: <CreateRoute owner="personal" step="details" /> },
  { path: '/vms/new/review', element: <CreateRoute owner="personal" step="review" /> },
  { path: '/vms/:vmId/monitoring', element: screen(VmMonitoringPage) },
  { path: '/vms/:vmId/snapshots', element: screen(VmSnapshotsPage) },
  { path: '/vms/:vmId/settings', element: screen(VmSettingsPage) },
  { path: '/vms/:vmId', element: screen(VmOverviewPage) },
  { path: '/teams/:teamId/vms', element: screen(TeamVmListPage) },
  { path: '/teams/:teamId/vms/new', element: <CreateRoute owner="team" step="spec" /> },
  { path: '/teams/:teamId/vms/new/details', element: <CreateRoute owner="team" step="details" /> },
  { path: '/teams/:teamId/vms/new/review', element: <CreateRoute owner="team" step="review" /> },
  { path: '/teams/:teamId/vms/:vmId/monitoring', element: screen(VmMonitoringPage) },
  { path: '/teams/:teamId/vms/:vmGrn/network', element: screen(VMNetworkPage) },
  { path: '/teams/:teamId/vms/:vmId/snapshots', element: screen(VmSnapshotsPage) },
  { path: '/teams/:teamId/vms/:vmId/settings', element: screen(VmSettingsPage) },
  { path: '/teams/:teamId/vms/:vmId', element: screen(VmOverviewPage) },
];
