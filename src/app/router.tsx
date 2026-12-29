import { loadRoleSelection } from '../pages/auth';
import { loadVmRoutes } from '../pages/vm';
import { loadAppRoutes } from '../pages/apps';
import { loadServerlessRoutes } from '../pages/serverless';
import { Suspense, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, Outlet, useParams, type RouteObject } from 'react-router';
import { loginCallbackLoader } from '../pages/auth';
import NotFoundPage, { RouteErrorBoundary } from '../pages/not-found';
import { getSessionUser } from '../entities/session';
import { applyDemoMode, isDemoMode } from '../shared/demo';
import { ensureWorkspaceSession } from './session/ensureWorkspaceSession';
import { GlobalStateDialogs } from '../widgets/student-shell';
import { useRouteFocus } from '../shared/lib';

import { DesignSystemPage } from '../pages/design-system';
import { PersonalResourcesPage } from '../pages/home';
import { LoginPage } from '../pages/auth';
import { DatabaseListPage } from '../pages/database';
import { DatabaseCreatePage } from '../pages/database';
import { DatabaseDetailPage } from '../pages/database';
import { DatabaseBackupsPage } from '../pages/database';
import { DatabaseSettingsPage } from '../pages/database';
import { AppsListPage } from '../pages/apps';
import { TeamAppsListPage } from '../pages/apps';
import { AppCreateSourcePage } from '../pages/apps';
import { AppCreateServicePage } from '../pages/apps';
import { AppSettingsPage } from '../pages/apps';
import { AppOverviewPage } from '../pages/apps';
import { TeamsHomePage } from '../pages/teams';
import { TeamCreatePage } from '../pages/teams';
import { TeamSettingsPage } from '../pages/teams';
import { TeamInvitationAcceptPage } from '../pages/teams';
import { VMNetworkPage } from '../pages/vm';
import { AccountSettingsPage } from '../pages/settings';
import { NotificationSettingsPage } from '../pages/settings';
import { PublicStatusPage } from '../pages/status';
import { PublicDocsPage } from '../pages/docs';
import { AuthenticatedDocsPage } from '../pages/docs';
import { AdminInfrastructurePage } from '../pages/admin';
import { ServerlessListPage } from '../pages/serverless';

/** 화면 코드를 받는 동안은 비워 둔다(각 화면이 자체 로딩 상태를 그린다). */
function page(Page: ComponentType) {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}

function TeamHomeRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamsHomePage teamId={teamId} />;
}

function HomeRoute() {
  if (!isDemoMode() && !getSessionUser()) return <Navigate to="/login" replace />;
  return (
    <Suspense fallback={null}>
      <PersonalResourcesPage />
    </Suspense>
  );
}

function TeamAppsRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamAppsListPage key={teamId} teamId={teamId ?? ''} />;
}

function TeamAppCreateSourceRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <AppCreateSourcePage key={teamId} teamId={teamId} />;
}

function TeamAppCreateServiceRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <AppCreateServicePage key={teamId} teamId={teamId} />;
}

function VMNetworkRoute() {
  const { vmGrn } = useParams<{ vmGrn: string }>();
  return <VMNetworkPage key={vmGrn} />;
}

let demoRoutes: RouteObject[] = [];
let demoSessionGate: RouteObject['Component'];

if (import.meta.env.DEV || isDemoMode()) {
  const [roleSelection, vms, databaseSupport, apps, serverless, sessionGate] = await Promise.all([
    loadRoleSelection(),
    loadVmRoutes(),
    import('./workflowRoutes'),
    loadAppRoutes(),
    loadServerlessRoutes(),
    import('../pages/demo-session'),
  ]);
  const RoleSelectionDemoPage = roleSelection.default;
  demoSessionGate = sessionGate.default;

  demoRoutes = [
    {
      path: '/__demo/role-selection',
      element: page(RoleSelectionDemoPage),
    },
    ...vms.demoVmRoutes,
    ...databaseSupport.demoDatabaseSupportRoutes,
    ...apps.demoAppRoutes,
    ...serverless.serverlessDemoRoutes,
  ];
}

const routes: RouteObject[] = [
  ...demoRoutes,
  {
    path: '/admin',
    element: <Navigate to="/admin/infra" replace />,
  },
  {
    path: '/',
    element: <HomeRoute />,
  },
  {
    path: '/login/callback',
    loader: loginCallbackLoader,
  },
  {
    path: '/login',
    element: page(LoginPage),
  },
  {
    path: '/apps/new/service',
    element: page(AppCreateServicePage),
  },
  {
    path: '/serverless',
    element: page(ServerlessListPage),
  },
  {
    path: '/teams/invitations/accept',
    element: page(TeamInvitationAcceptPage),
  },
  {
    path: '/teams/new',
    element: page(TeamCreatePage),
  },
  {
    path: '/teams/:teamId/apps',
    element: page(TeamAppsRoute),
  },
  {
    path: '/teams/:teamId/apps/new/service',
    element: page(TeamAppCreateServiceRoute),
  },
  {
    path: '/teams/:teamId/apps/new',
    element: page(TeamAppCreateSourceRoute),
  },
  {
    path: '/teams/:teamId/settings',
    element: page(TeamSettingsRoute),
  },
  {
    path: '/teams/:teamId',
    element: page(TeamHomeRoute),
  },
  {
    path: '/teams',
    element: page(TeamHomeRoute),
  },
  {
    path: '/apps/new',
    element: page(AppCreateSourcePage),
  },
  {
    path: '/apps/:appGrn/settings',
    element: page(AppSettingsRoute),
  },
  {
    path: '/apps/:appGrn',
    element: page(AppOverviewRoute),
  },
  {
    path: '/apps',
    element: page(AppsListPage),
  },
  {
    path: '/vms/:vmGrn/network',
    element: page(VMNetworkRoute),
  },
  {
    path: '/settings',
    element: page(AccountSettingsPage),
  },
  {
    path: '/settings/notifications',
    element: page(NotificationSettingsPage),
  },
  {
    path: '/docs',
    element: page(PublicDocsPage),
  },
  {
    path: '/help',
    element: page(AuthenticatedDocsPage),
  },
  {
    path: '/status',
    element: page(PublicStatusPage),
  },
  {
    path: '/admin/infra',
    element: page(AdminInfrastructurePage),
  },
  {
    path: '/admin/vms',
    element: page(AdminInfrastructurePage),
  },
  {
    path: '/databases/new',
    element: page(DatabaseCreatePage),
  },
  {
    path: '/databases/:databaseGrn/settings',
    element: page(DatabaseSettingsRoute),
  },
  {
    path: '/databases/:databaseGrn/backups',
    element: page(DatabaseBackupsRoute),
  },
  {
    path: '/databases/:databaseGrn',
    element: page(DatabaseDetailRoute),
  },
  {
    path: '/databases',
    element: page(DatabaseListPage),
  },
  {
    path: '/__design-system',
    element: page(DesignSystemPage),
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

function AppRoot() {
  useRouteFocus();
  return (
    <>
      <Outlet />
      <GlobalStateDialogs />
    </>
  );
}

export const router = createBrowserRouter([{
  Component: AppRoot,
  loader: ({ request }) => {
    const url = new URL(request.url);
    applyDemoMode(url.search);
    ensureWorkspaceSession(url.pathname);
    return null;
  },
  errorElement: <RouteErrorBoundary />,
  children: demoSessionGate ? [{ Component: demoSessionGate, children: routes }] : routes,
}]);

function AppSettingsRoute() {
  const { appGrn } = useParams<{ appGrn: string }>();
  return <AppSettingsPage key={appGrn} />;
}

function AppOverviewRoute() {
  const { appGrn } = useParams<{ appGrn: string }>();
  return <AppOverviewPage key={appGrn} />;
}

function TeamSettingsRoute() {
  const { teamId } = useParams<{ teamId: string }>();
  return <TeamSettingsPage key={teamId} teamId={teamId ?? ''} />;
}

function DatabaseDetailRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseDetailPage key={databaseGrn} />;
}

function DatabaseBackupsRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseBackupsPage key={databaseGrn} />;
}

function DatabaseSettingsRoute() {
  const { databaseGrn } = useParams<{ databaseGrn: string }>();
  return <DatabaseSettingsPage key={databaseGrn} />;
}
