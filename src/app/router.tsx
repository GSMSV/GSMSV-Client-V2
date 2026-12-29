import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, Outlet, useParams, type RouteObject } from 'react-router';
import { loginCallbackLoader } from '../pages/auth/callback/loader';
import NotFoundPage, { RouteErrorBoundary } from '../pages/not-found/NotFoundPage';
import { getSessionUser } from '../entities/session';
import { applyDemoMode, isDemoMode } from '../shared/demo';
import { ensureWorkspaceSession } from './session/ensureWorkspaceSession';
import { GlobalStateDialogs } from '../widgets/student-shell';
import { useRouteFocus } from '../shared/lib';

const DesignSystemPage = lazy(() => import('../pages/design-system/DesignSystemPage'));
const PersonalResourcesPage = lazy(() => import('../pages/home/PersonalResourcesPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const DatabaseListPage = lazy(() => import('../pages/database/DatabaseListPage'));
const DatabaseCreatePage = lazy(() => import('../pages/database/DatabaseCreatePage'));
const DatabaseDetailPage = lazy(() => import('../pages/database/DatabaseDetailPage'));
const DatabaseBackupsPage = lazy(() => import('../pages/database/DatabaseBackupsPage'));
const DatabaseSettingsPage = lazy(() => import('../pages/database/DatabaseSettingsPage'));
const AppsListPage = lazy(() => import('../pages/apps/AppsListPage'));
const TeamAppsListPage = lazy(() => import('../pages/apps/TeamAppsListPage'));
const AppCreateSourcePage = lazy(() => import('../pages/apps/AppCreateSourcePage'));
const AppCreateServicePage = lazy(() => import('../pages/apps/AppCreateServicePage'));
const AppSettingsPage = lazy(() => import('../pages/apps/AppSettingsPage'));
const AppOverviewPage = lazy(() => import('../pages/apps/AppOverviewPage'));
const TeamsHomePage = lazy(() => import('../pages/teams/TeamsHomePage'));
const TeamCreatePage = lazy(() => import('../pages/teams/TeamCreatePage'));
const TeamSettingsPage = lazy(() => import('../pages/teams/TeamSettingsPage'));
const TeamInvitationAcceptPage = lazy(() => import('../pages/teams/TeamInvitationAcceptPage'));
const VMNetworkPage = lazy(() => import('../pages/network/VMNetworkPage'));
const AccountSettingsPage = lazy(() => import('../pages/settings/AccountSettingsPage'));
const NotificationSettingsPage = lazy(() => import('../pages/settings/NotificationSettingsPage'));
const PublicStatusPage = lazy(() => import('../pages/status/PublicStatusPage'));
const PublicDocsPage = lazy(() => import('../pages/docs/PublicDocsPage'));
const AuthenticatedDocsPage = lazy(() => import('../pages/docs/AuthenticatedDocsPage'));
const AdminInfrastructurePage = lazy(() => import('../pages/admin/AdminInfrastructurePage'));
const ServerlessListPage = lazy(() => import('../pages/serverless/ServerlessListPage'));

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
    import('../pages/auth/RoleSelectionDemoPage'),
    import('../pages/vm/demoRoutes'),
    import('./workflowRoutes'),
    import('../pages/apps/demoRoutes'),
    import('../pages/serverless/routes'),
    import('../pages/demo/DemoSessionGate'),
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
